import { pool } from "../database.js";

const HOURS_PER_DAY = 8;

export default class LeaveService {
  //----------------------------------------------Leave-page-----------------------------------------------
  //-----------------------------------------login-----------------------------------------
  async loginWithQuota(username, password) {
    let connection;
    try {
      connection = await pool.getConnection();
      await connection.beginTransaction();

      //login
      const user = await loginQuery(connection, username, password);
      const { id: emp_id, gender, startwork, probation_days } = user;

      //currentYear&nextYear
      const currentYear = new Date().getFullYear();
      const nextYear = currentYear + 1;

      //ทดลองงานไหม
      const isPassed = checkPassedProbation(startwork, probation_days);
      const flag = isPassed ? 1 : 0;

      for (let targetYear of [currentYear, nextYear]) {

        // ล็อกแถวเพื่อป้องกันการเขียนซ้ำ
        await lockLeaveQuota(connection, emp_id, targetYear);

        // สร้างแถวที่ยังไม่มี 
        const leaveTypes = await getLeaveTypesToCreate(connection, emp_id, targetYear, gender, flag);
        // console.log("leaveTypes", leaveTypes);
        await insertLeaveQuota(connection, emp_id, targetYear, leaveTypes);

        // คำนวณยอดโอนสำหรับแถวที่มีอยู่แล้ว (สำคัญมากสำหรับการเทสเคสที่หยอดข้อมูลไว้ก่อน)
        await processCarryOverForExisting(connection, emp_id, targetYear);

        // คืนสิทธิ์ลาล่วงหน้า (ต้องทำก่อน Expire เพราะต้องใช้ยอด lastRemain ที่เพิ่งคำนวณมา)
        await reconcileAdvanceLeave(connection, emp_id, targetYear);

        // อัปเดตวันหมดอายุ (ตัดยอดทิ้งหลังจากคืนสิทธิ์เสร็จแล้ว)
        await updateExpiredQuota(connection, emp_id, targetYear);
      }

      await connection.commit();
      return user;
    } catch (err) {
      if (connection) await connection.rollback();
      throw err;
    } finally {
      if (connection) connection.release();
    }
  }


  //-----------------------------------------getProgressFromView-----------------------------------------


  async getProgressFromView(employee) {
    if (!employee || !employee.id) {
      return { quota: [] };
    }

    try {
      let sqlQuota = `SELECT * FROM Leave_data_all WHERE empID = '${employee.id}'`;
      const [quotaRows] = await pool.query(sqlQuota);

      const filteredQuota = quotaRows.filter(quota => {
        // ตรวจเพศ 
        if (quota.gender && quota.gender !== 'ลาได้ทุกเพศ' && quota.gender !== employee.gender) {
          return false;
        }

        // ตรวจสอบสถานะทดลองงาน
        if (quota.probation === 1) {
          const isPassed = checkPassedProbation(employee.startwork, employee.probation_days);
          if (!isPassed) return false;
        }

        return true;
      });
      // console.log("filteredQuota", filteredQuota);
      return { quota: filteredQuota };
    } catch (error) {
      console.error("Error in getProgressFromView:", error);
      throw error;
    }
  }




  //-----------------------------------------createLeave-----------------------------------------
  async createLeave(
    new_Leave,
    update_quotaLeave,
    insert_request,
    insert_approval
  ) {
    let connection = null;
    try {
      connection = await pool.getConnection();
      await connection.beginTransaction();

      // เช็คเวลาลาซ้ำ
      const isOverlap = await checkLeaveOverlap(connection, new_Leave);
      if (isOverlap) {
        throw new Error("ไม่สามารถลาซ้ำช่วงเวลาเดิมได้");
      }

      const resultreq = await insertRequest(connection, insert_request);

      const request_id = resultreq.insertId;
      new_Leave.request_id = request_id;
      insert_approval.request_id = request_id;

      await insertLeave(connection, new_Leave);
      await createApprove(connection, insert_approval);
      await updateLeavequota(connection, update_quotaLeave);

      await connection.commit();
      connection.release();
      return { request_id };
    } catch (error) {
      if (connection) {
        await connection.rollback();
        connection.release();
      }
      throw error;
    }
  }

  //----------------------------------------------HR-page-----------------------------------------------
  async getLeaveTypes() {
    let sql = "SELECT * FROM Leave_type";
    const [rows] = await pool.query(sql);
    return rows;
  }

  async createLeaveType(data) {
    let sql = "INSERT INTO Leave_type SET ?";
    const [result] = await pool.query(sql, data);
    return result;
  }

  async updateLeaveType(id, updateFields) {
    let connection = null;
    try {
      connection = await pool.getConnection();
      await connection.beginTransaction();

      // อัปเดตตาราง Leave_type
      await executeUpdateLeaveType(connection, id, updateFields);

      // ถ้ามีการแก้ไข 'amount' -> Sync Quota
      if (updateFields.amount !== undefined) {
        await executeSyncLeaveQuota(connection, id, updateFields.amount);
      }

      await connection.commit();
      connection.release();
      return true;

    } catch (error) {
      if (connection) {
        await connection.rollback();
        connection.release();
      }
      throw error;
    }
  }

  async showLeaveType(id, status) {
    try {
      const sql_update = `UPDATE Leave_type SET is_deleted = ${status} WHERE id = ${id} LIMIT 1`;
      const [result] = await pool.query(sql_update);
      return result;
    } catch (error) {
      console.error("showLeaveType error:", error);
      throw error;
    }
  }

  //----------------------------------------------mployee-page-----------------------------------------------
  //-----------------------------------------getLeaveInfoTable-----------------------------------------

  async getInfoFromView(emp_id) {
    try {
      const sql = `SELECT * FROM Leave_quota_all WHERE leave_created_by = '${emp_id}'`;
      const [rows] = await pool.query(sql);
      return rows;
    } catch (error) {
      console.error("getInfoFromView error:", error);
      throw error;
    }
  }

  async cancle_and_approve_Leave(data_cancel) {
    let connection = null;
    try {
      // console.log(data_cancel);

      connection = await pool.getConnection();
      await connection.beginTransaction();

      // await insertLeave(connection, new_Leave);
      await Updateapprove_cancel_and_approve(connection, data_cancel);
      await UpdateRequest_cancel_and_approve(connection, data_cancel);


      if (data_cancel.status === 3 || data_cancel.status === 4) await returnQuota(connection, data_cancel);

      const [result] = await connection.commit();
      connection.release();
      return result;
    } catch (error) {
      if (connection) {
        await connection.rollback();
        connection.release();
      }
      throw error;
    }
  }

  //----------------------------------------------HR-Leave-page-----------------------------------------------
  //-----------------------------------------get_HR_LeaveInfoTable-----------------------------------------
  async get_All_employee() {
    let sql = "SELECT * FROM Get_emp_data";
    const [rows] = await pool.query(sql);
    return rows;
  }

  async get_HR_InfoFromView() {
    const sql = `SELECT * FROM Leave_quota_all`;
    const [rows] = await pool.query(sql);
    return rows;
  }

  //----------------------------------------------HR_Manage_leave-page-----------------------------------------------
  //-----------------------------------------getProgressFromView_hr-----------------------------------------
  async get_HR_LeavedataTable() {
    try {
      const years = new Date().getFullYear();
      const sql = "SELECT * FROM Leave_data_all WHERE years = ?";
      const [rows] = await pool.query(sql, [years]);
      return rows;
    } catch (error) {
      console.error("get_HR_LeavedataTable error:", error);
      throw error;
    }
  }

  async updateManageLeave(data, histories) {
    let connection = null;
    try {
      connection = await pool.getConnection();
      await connection.beginTransaction();

      // await insertLeave(connection, new_Leave);
      await update_manageLeave(connection, data);
      await insert_history(connection, histories);

      const [result] = await connection.commit();
      connection.release();
      return result;
    } catch (error) {
      if (connection) {
        await connection.rollback();
        connection.release();
      }
      throw error;
    }
  }

  async HR_AddLeaveType(newLeaveQuota, history) {
    let connection = null;
    try {
      connection = await pool.getConnection();
      await connection.beginTransaction();

      await insert_LeaveQuota(connection, newLeaveQuota);
      await insert_history(connection, [history]);

      const [result] = await connection.commit();
      connection.release();
      return result;
    } catch (error) {
      if (connection) {
        await connection.rollback();
        connection.release();
      }
      throw error;
    }
  }

  async deleteLeaveType(id, empID) {
    try {
      const sql = "DELETE FROM Leave_quota WHERE id = ? AND emp_id = ? LIMIT 1";
      const [result] = await pool.query(sql, [id, empID]);
      return result;
    } catch (error) {
      console.error("deleteLeaveType error:", error);
      throw error;
    }
  }

  async history(data) {
    let sql = "SELECT * FROM Leave_history";
    const [result] = await pool.query(sql, data);
    return result;
  }
}






//--------------------------------------------------generate quota and login-----------------------------------------------

const loginQuery = async (connection, username, password) => {
  try {
    const sql = `
      SELECT *
      FROM Get_emp_data
      WHERE userName = ? AND password = ?
    `;

    const [rows] = await connection.query(sql, [username, password]);

    if (!rows.length) {
      throw new Error("Username หรือ Password ไม่ถูกต้อง");
    }

    return rows[0];
  } catch (error) {
    console.error("loginQuery error:", error);
    throw error;
  }
};
;

// เอาไปใช้ที่อื่นด้วย
const checkPassedProbation = (startwork, probation_days) => {
  if (!startwork || probation_days === null) return true;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const startDate = new Date(startwork);
  const passDate = new Date(startDate);
  passDate.setDate(startDate.getDate() + parseInt(probation_days));
  passDate.setHours(0, 0, 0, 0);

  return today >= passDate;
};



const lockLeaveQuota = async (connection, emp_id, year) => {
  try {
    const sql = `
      SELECT id
      FROM Leave_quota
      WHERE emp_id = ? AND year = ?
      FOR UPDATE
    `;

    await connection.query(sql, [emp_id, year]);
  } catch (error) {
    console.error("lockLeaveQuota error:", error);
    throw error;
  }
};


const getLeaveTypesToCreate = async (connection, emp_id, year, gender, isPassedProbationFlag) => {
  try {
    const sql = `
      SELECT 
        lt.id, 
        lt.amount, 
        lt.carry_over, 
        lt.max_carry, 
        lt.carry_over_cap
      FROM Leave_type lt
      LEFT JOIN Leave_quota lq
        ON lq.leave_type_id = lt.id
        AND lq.emp_id = '${emp_id}'
        AND lq.year = ${year}
      WHERE lt.is_deleted = 0
        AND (lt.gender = 'ลาได้ทุกเพศ' OR lt.gender = '${gender}')
        AND lq.id IS NULL
        AND (${isPassedProbationFlag} = 1 OR lt.probation = 1)
    `;

    const [rows] = await connection.query(sql);

    return rows;
  } catch (error) {
    console.error("getLeaveTypesToCreate error:", error);
    throw error;
  }
};


// ดึงยอดของปีที่แล้วทั้งหมดมาเป็น Object เพื่อลดจำนวน Query
const getAllPreviousYearQuotas = async (connection, emp_id, year) => {
  try {
    const lastYear = year - 1;
    const sql = "SELECT leave_type_id, max, remain FROM Leave_quota WHERE emp_id = ? AND year = ?";
    const [rows] = await connection.query(sql, [emp_id, lastYear]);

    // แปลงเป็น Object { leave_type_id: { max, remain } }
    const quotaMap = {};
    for (const row of rows) {
      quotaMap[row.leave_type_id] = { max: row.max, remain: row.remain };
    }
    return quotaMap;
  } catch (error) {
    console.error("getAllPreviousYearQuotas error:", error);
    throw error;
  }
};


const insertLeaveQuota = async (connection, emp_id, year, leaveTypes) => {
  if (!leaveTypes.length) return;

  try {
    const currentYear = new Date().getFullYear();
    const prevQuotaMap = await getAllPreviousYearQuotas(connection, emp_id, year);

    const values = [];
    for (const t of leaveTypes) {
      const currentAmount = (t.amount || 0) * HOURS_PER_DAY;
      let lastMax = 0;
      let lastRemain = 0;

      if (t.carry_over === 1 && year === currentYear) {
        const prevQuota = prevQuotaMap[t.id];
        if (prevQuota) {
          const carryFromLastYear = prevQuota.remain || 0;
          const maxCarryLimit = (t.max_carry || 0) * HOURS_PER_DAY;
          lastRemain = Math.min(carryFromLastYear, maxCarryLimit);
          lastMax = lastRemain;

          const capLimit = (t.carry_over_cap || 0) * HOURS_PER_DAY;
          if ((currentAmount + lastRemain) > capLimit) {
            lastRemain = Math.max(0, capLimit - currentAmount);
            lastMax = lastRemain;
          }
        }
      }

      values.push([
        emp_id, t.id, year, currentAmount, currentAmount, lastMax, lastRemain, new Date()
      ]);
    }

    const sql = `
      INSERT INTO Leave_quota 
      (emp_id, leave_type_id, year, max, remain, lastMax, lastRemain, created_at) 
      VALUES ?
    `;
    await connection.query(sql, [values]);
  } catch (error) {
    console.error("insertLeaveQuota error:", error);
    throw error;
  }
};

const updateExpiredQuota = async (connection, emp_id, year) => {
  try {
    const currentMonth = new Date().getMonth(); // 0-11

    const sqlUpdate = `
      UPDATE Leave_quota lq
      JOIN Leave_type lt ON lq.leave_type_id = lt.id
      SET lq.lastRemain = 0
      WHERE lq.emp_id = ? 
        AND lq.year = ? 
        AND lq.lastRemain > 0 
        AND lt.carry_over_expiration_date IS NOT NULL 
        AND lt.carry_over_expiration_date != 'ไม่มีวันหมดอายุ'
        AND (
          FIELD(lt.carry_over_expiration_date,
            'มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน',
            'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'
          ) - 1 <= ?
        )
    `;

    await connection.query(sqlUpdate, [emp_id, year, currentMonth]);
  } catch (error) {
    console.error("updateExpiredQuota error:", error);
    throw error;
  }
};


// คำนวณโอนสิทธิ์ให้กับแถวที่ถูกสร้างไว้แล้ว (ใช้สำหรับ Reconcile และปีล่วงหน้าที่กลายเป็นปีปัจจุบัน)
const processCarryOverForExisting = async (connection, emp_id, year) => {
  const currentYear = new Date().getFullYear();
  if (year !== currentYear) return;

  try {
    const prevQuotaMap = await getAllPreviousYearQuotas(connection, emp_id, year);

    const sqlSelect = `
      SELECT lq.id, lq.leave_type_id, lt.max_carry, lt.carry_over_cap, lt.amount
      FROM Leave_quota lq
      JOIN Leave_type lt ON lq.leave_type_id = lt.id
      WHERE lq.emp_id = '${emp_id}' AND lq.year = ${year} 
        AND lq.lastMax = 0 AND lq.lastRemain = 0
        AND lt.carry_over = 1
    `;
    const [rows] = await connection.query(sqlSelect);

    for (const row of rows) {
      const prevQuota = prevQuotaMap[row.leave_type_id];
      if (prevQuota) {
        const carryFromLastYear = prevQuota.remain || 0;
        const maxCarryLimit = (row.max_carry || 0) * HOURS_PER_DAY;
        let lastRemain = Math.min(carryFromLastYear, maxCarryLimit);
        let lastMax = lastRemain;

        const currentAmount = (row.amount || 0) * HOURS_PER_DAY;
        const capLimit = (row.carry_over_cap || 0) * HOURS_PER_DAY;

        if ((currentAmount + lastRemain) > capLimit) {
          lastRemain = Math.max(0, capLimit - currentAmount);
          lastMax = lastRemain;
        }

        if (lastMax > 0 || lastRemain > 0) {
          await connection.query(
            "UPDATE Leave_quota SET lastMax = ?, lastRemain = ? WHERE id = ?",
            [lastMax, lastRemain, row.id]
          );
        }
      }
    }
  } catch (error) {
    console.error("processCarryOverForExisting error:", error);
    throw error;
  }
};

// คืนสิทธิ์ที่ลาล่วงหน้าไป (Reconcile Advance Leave)
const reconcileAdvanceLeave = async (connection, emp_id, year) => {

  const sqlSelect = `
    SELECT id, max, remain, lastRemain 
    FROM Leave_quota 
    WHERE emp_id = ? AND year = ? AND remain < max AND lastRemain > 0
  `;
  const [quotas] = await connection.query(sqlSelect, [emp_id, year]);

  for (const q of quotas) {
    const usedAdvance = q.max - q.remain;
    const restoreAmount = Math.min(usedAdvance, q.lastRemain);

    if (restoreAmount > 0) {
      const sqlUpdate = `
        UPDATE Leave_quota 
        SET remain = remain + ?, 
            lastRemain = lastRemain - ? 
        WHERE id = ?
      `;
      await connection.query(sqlUpdate, [restoreAmount, restoreAmount, q.id]);
    }
  }
};

//----------------------------------------------Leave-page-----------------------------------------------
//-----------------------------------------createLeave-----------------------------------------
const insertLeave = async (connection, new_Leave) => {
  try {
    let sql = "INSERT INTO `Leave` SET ?";
    await connection.query(sql, new_Leave);
  } catch (error) {
    console.error("insertLeave error:", error);
    throw error;
  }
};

const updateLeavequota = async (connection, update_quotaLeave) => {
  try {
    const sql = `
      UPDATE Leave_quota
      SET lastRemain = ?, remain = ?
      WHERE emp_id = '${update_quotaLeave.emp_id}' AND leave_type_id = '${update_quotaLeave.leave_type_id}'  AND year = '${update_quotaLeave.year}'
    `;

    // WHERE emp_id = '${update_quotaLeave.emp_id}' AND leave_type_id = '${update_quotaLeave.leave_type_id}'  AND year = '${update_quotaLeave.year}'
    const values = [update_quotaLeave.lastRemain, update_quotaLeave.remain];
    // console.log(values);
    await connection.query(sql, values);
  } catch (error) {
    console.error("updateLeavequota error:", error);
    throw error;
  }
};

//----------------------------------------------function-----------------------------------------------


const insertRequest = async (connection, insert_request) => {
  try {
    let sql = "INSERT INTO Request SET ?";
    const [result] = await connection.query(sql, insert_request);
    return result;
  } catch (error) {
    console.error("InsertRequest error:", error);
    throw error;
  }
};

const createApprove = async (connection, insert_approval) => {
  try {
    let sql = "INSERT INTO approval SET ?";
    await connection.query(sql, insert_approval);
  } catch (error) {
    console.error("createApprove error:", error);
    throw error;
  }
};


const checkLeaveOverlap = async (connection, new_Leave) => {
  const sql = `
    SELECT 1
    FROM \`Leave\`
    WHERE created_by = ?
      AND start <= ?
      AND end   >= ?
      AND request_id IN (
        SELECT id
        FROM Request
        WHERE sts IN (1, 2)
      )
    LIMIT 1
  `;

  const [rows] = await connection.query(sql, [
    new_Leave.created_by,
    new_Leave.end,
    new_Leave.start,
  ]);

  return rows.length > 0;
};



const returnQuota = async (connection, data_cancel) => {
  try {
    const sql = `
        UPDATE Leave_quota SET lastRemain = ?, remain = ?
        WHERE emp_id = '${data_cancel.emp_id}' AND leave_type_id = '${data_cancel.leave_type_id}'  AND year = '${data_cancel.year}' `;

    await connection.query(sql, [data_cancel.newLastRemain, data_cancel.newRemain]);

  } catch (error) {
    console.error("returnQuota error:", error);
    throw error;
  }
}

//----------------------------------------------Update_cancel-----------------------------------------------

const UpdateRequest_cancel_and_approve = async (connection, data_cancel) => {
  try {
    // console.log("updateLeavequota", data_cancel);
    const sql = `UPDATE Request SET sts = ${data_cancel.status} WHERE id = '${data_cancel.request_id}'`;
    await connection.query(sql);
  } catch (error) {
    console.error("UpdateRequest_cancel error:", error);
    throw error;
  }
};

const Updateapprove_cancel_and_approve = async (connection, data_cancel) => {
  try {
    const sql = `
        UPDATE approval
        SET 
            approval_status = ${data_cancel.status}, 
            reason = ?, 
            action_by = ?, 
            action_at = ?
        WHERE request_id = ${data_cancel.request_id}
      `;

    await connection.query(sql, [
      data_cancel.reason,
      data_cancel.approve_emp,
      data_cancel.action_at,
    ]);
  } catch (error) {
    console.error("Updateapprove_cancel error:", error);
    throw error;
  }
};

//----------------------------------------------HR_Manage_leave-page-----------------------------------------------
//-----------------------------------------getProgressFromView_hr-----------------------------------------

const update_manageLeave = async (connection, data) => {
  const currentYear = new Date().getFullYear();
  try {
    for (const item of data) {
      const { id, ...fields } = item;

      const sql = `UPDATE Leave_quota SET ? WHERE id = '${id}' AND year = '${currentYear}'`;
      await connection.query(sql, [fields]);
    }
  } catch (error) {
    // console.log("update_manageLeave error:", error);
    throw error;
  }
};

const insert_LeaveQuota = async (connection, data) => {
  try {
    const sql = "INSERT INTO Leave_quota SET ?";
    const [result] = await connection.query(sql, data);
    return result;
  } catch (error) {
    throw error;
  }
};

const insert_history = async (connection, data_manage) => {
  // console.log("data_manage", data_manage);
  try {
    const sql = `INSERT INTO Leave_history_amount SET ?`;

    for (const history of data_manage) {
      await connection.query(sql, history);
    }
  } catch (error) {
    // console.log("InsertRequest error:", error);
    throw error;
  }
};



//----------------------------------------------HR-page-----------------------------------------------

const executeUpdateLeaveType = async (connection, id, updateFields) => {
  const sql = `UPDATE Leave_type SET ? WHERE id = ${id} LIMIT 1`;
  await connection.query(sql, [updateFields]);
};

const executeSyncLeaveQuota = async (connection, leaveTypeId, newAmount) => {
  const currentYear = new Date().getFullYear();
  const newMaxHours = newAmount * HOURS_PER_DAY;
  const sql = `
        UPDATE Leave_quota
        SET 
        remain = remain + (? - max),
        max = ?
        WHERE leave_type_id = ? AND year = ?
    `;

  await connection.query(sql, [newMaxHours, newMaxHours, leaveTypeId, currentYear]);
};






