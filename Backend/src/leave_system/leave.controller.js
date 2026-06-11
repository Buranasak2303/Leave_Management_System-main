import LeaveService from "./leave.service.js";

//-----------------------------------------login-----------------------------------------

// ฝั่งชั้นเจนquotaยังไม่ครบ 
export const login = async (req, res) => {
  try {
    const service = new LeaveService();

    const user = await service.loginWithQuota(
      req.body.username,
      req.body.password
    );

    res.status(200).send({
      status: "success",
      code: 1,
      message: "Login success",
      result: user,
    });

  } catch (error) {
    res.status(500).send({
      status: "login failed",
      code: 0,
      message: error.message,
    });
  }
};

//  --------------------------------Leave -------------------------------

export const getProgressFromView = async (req, res) => {
  try {
    let { employee } = req.body;
    // console.log(employee)
    const response = await new LeaveService().getProgressFromView(employee);
    // console.log("getProgressFromView", response.quota);
    res.status(200).send({
      status: "success",
      code: 1,
      message: "สำเร็จ",
      result: response.quota,
    });
    // console.log(response);
  } catch (error) {
    res.status(500).send({
      status: "failed",
      code: 0,
      message: error.message,
    });
  }
};




export const createLeave = async (req, res) => {
  try {
    const insert_Leavedata = req.body.insert_Leavedata;
    const update_Leavedata = req.body.update_Leavedata;
    const insert_approve = req.body.insert_approve;
    // console.log("insert_Leavedata", req.body)


    //  create doc_no.  format ยังไม่รู้
    // 1) ปี พ.ศ.
    const now = new Date();
    const year = now.getFullYear() + 543; // พ.ศ.
    const month = String(now.getMonth() + 1).padStart(2, "0");

    // 2) แปลง emp_id ให้เป็น 3 หลัก เช่น 2 → 002
    const empIdPad = String(insert_Leavedata.created_by).padStart(3, "0");

    // 3) running number (ตัวอย่าง: ใช้ random ก่อน)
    const running = String(Math.floor(Math.random() * 999) + 1).padStart(3, "0");
    // 4) สร้าง doc_no
    const doc_no = `LE-${year}${month}${empIdPad}${running}`;

    //-------------------------------------
    let insert_request = {
      doc_no: doc_no,
      title: insert_Leavedata.count_leave,
      type: 1,
      sts: 1,
      created_at: new Date(),
      created_by: update_Leavedata.emp_id,
    };


    let new_Leave = {
      request_id: "",
      start: insert_Leavedata.start,
      // กันลาซ่ำ
      end: insert_Leavedata.count_leave === 'ลาทั้งวัน'
        ? `${insert_Leavedata.end} 23:59:59`
        : insert_Leavedata.end,
      reason: insert_Leavedata.reason,
      type: insert_Leavedata.type,
      count_leave: insert_Leavedata.count_leave,
      created_at: new Date(),
      created_by: insert_Leavedata.created_by,
    };

    let update_quotaLeave = {
      emp_id: update_Leavedata.emp_id,
      lastRemain: update_Leavedata.lastRemain,
      leave_type_id: update_Leavedata.leave_type_id,
      remain: update_Leavedata.remain,
      year: update_Leavedata.leave_years,
    };

    let insert_approval = {
      request_id: "",
      level: 1,
      approval_status: 1,
      org_chart: insert_approve.org_chart,
      approve_emp: insert_approve.approve_emp,
      created_at: new Date(),
      level_position: insert_approve.level_position,
    };

    // console.log("new_Leave", new_Leave);
    // console.log("update_quotaLeave", update_quotaLeave);
    // console.log("insert_request", insert_request);
    // console.log("insert_approve", insert_approval);

    const response = await new LeaveService().createLeave(
      new_Leave,
      update_quotaLeave,
      insert_request,
      insert_approval
    );

    res.status(201).send({
      status: "success",
      code: 1,
      message: "เพิ่มใบลาสำเร็จ",
      result: response,
    });
  } catch (error) {
    res.status(400).send({
      status: "failed",
      code: 0,
      message: error.message || "ไม่สามารถเพิ่มใบลาได้",
    });
  }
};

//  ----------------Leave HR -------------------

export const getLeaveTypes = async (req, res) => {
  try {
    const response = await new LeaveService().getLeaveTypes();

    res.status(200).send({
      status: "success",
      code: 1,
      message: "ค้นหาข้อมูลสำเร็จ",
      result: response,
    });
  } catch (error) {
    res.status(500).send({
      status: "failed",
      code: 0,
      message: error.message,
    });
  }
};

export const createLeaveType = async (req, res) => {
  try {
    // console.log(req.body);

    let newleavetype = {
      name_th: req.body.name_th,
      name_en: req.body.name_en,
      description: req.body.description,
      amount: req.body.amount,
      gender: req.body.gender,
      min_time_leave: req.body.min_time_leave,
      probation: req.body.probation || 0,
      non_pay: req.body.non_pay || 0,
      carry_over: req.body.carry_over || 0,
      max_carry: req.body.max_carry,
      carry_over_cap: req.body.carry_over_cap,
      carry_over_expiration_date: req.body.carry_over_expiration_date,
      count_probation: req.body.count_probation || 0,
      created_at: new Date(),
      created_by: req.body.created_by,
      is_deleted: 0,
    };

    // console.log(newleavetype);

    if (!newleavetype) {
      return res.status(400).send({
        status: "failed",
        code: 0,
        message: "ไม่มีข้อมูล",
      });
    }

    const response = await new LeaveService().createLeaveType(newleavetype);

    res.status(201).send({
      status: "success",
      code: 1,
      message: "สร้างประเภทการลาสำเร็จ",
      result: response,
    });
  } catch (error) {
    res.status(500).send({
      status: "failed",
      code: 0,
      message: error.message,
    });
  }
};

export const updateLeaveType = async (req, res) => {
  console.log("updateLeaveType");
  try {
    // console.log(req.body);

    // แยก id กับ field ที่จะอัพเดต เพราะจะใช้ id แค่บอกว่าอันไหนที่จะอัพเดต
    const { id, ...updateFields } = req.body;

    const response = await new LeaveService().updateLeaveType(id, updateFields);

    res.status(201).send({
      status: "success",
      code: 1,
      message: "สร้างประเภทการลาสำเร็จ",
      result: response,
    });
  } catch (error) {
    res.status(500).send({
      status: "failed",
      code: 0,
      message: error.message,
    });
  }
};

// soft delete ไม่ได้ลบจริงๆ แต่ถ้าปิด จะไม่มีใครใช้ได้
export const showLeaveType = async (req, res) => {
  try {
    let { id, is_deleted } = req.body;

    const response = await new LeaveService().showLeaveType(id, is_deleted);

    res.status(200).send({
      status: "success",
      code: 1,
      message: "สำเร็จ",
      result: response,
    });
  } catch (error) {
    res.status(500).send({
      status: "failed",
      code: 0,
      message: error.message,
    });
  }
};

//----------------------------------------------mployee-page-----------------------------------------------
//  ----------------Leave Info -------------------

export const getInfoFromView = async (req, res) => {
  try {
    const { emp_id } = req.body;
    // console.log(emp_id);
    const response = await new LeaveService().getInfoFromView(emp_id);

    res.status(200).send({
      status: "success",
      code: 1,
      message: "ค้นหาข้อมูลสำเร็จ",
      result: response,
    });
    // console.log(response);
  } catch (error) {
    res.status(500).send({
      status: "failed",
      code: 0,
      message: error.message,
    });
  }
};

// Exporting function
export const cancle_and_approve_Leave = async (req, res) => {
  try {
    const data_cancel = {
      ...req.body,
      action_at: new Date(),
    };

    const response = await new LeaveService().cancle_and_approve_Leave(data_cancel);

    res.status(200).send({
      status: "success",
      code: 1,
      message: "ค้นหาข้อมูลสำเร็จ",
      result: response,
    });
    // console.log(response);
  } catch (error) {
    res.status(500).send({
      status: "failed",
      code: 0,
      message: error.message,
    });
  }
};

//----------------------------------------------HR-Leave-page-----------------------------------------------
//-----------------------------------------get_HR_LeaveInfoTable-----------------------------------------
export const get_All_employee = async (req, res) => {
  try {
    const response = await new LeaveService().get_All_employee();
    res.status(200).send({
      status: "success",
      code: 1,
      message: "ค้นหาข้อมูลสำเร็จ",
      result: response,
    });
  } catch (error) {
    res.status(500).send({
      status: "failed",
      code: 0,
      message: error.message,
    });
  }
};

export const get_HR_InfoFromView = async (req, res) => {
  try {
    const response = await new LeaveService().get_HR_InfoFromView();

    res.status(200).send({
      status: "success",
      code: 1,
      message: "ค้นหาข้อมูลสำเร็จ",
      result: response,
    });
    // console.log(response);
  } catch (error) {
    res.status(500).send({
      status: "failed",
      code: 0,
      message: error.message,
    });
  }
};

//----------------------------------------------HR_Manage_leave-page-----------------------------------------------
//-----------------------------------------getProgressFromView_hr-----------------------------------------

export const get_HR_LeavedataTable = async (req, res) => {
  try {
    const response = await new LeaveService().get_HR_LeavedataTable();
    res.status(200).send({
      status: "success",
      code: 1,
      message: "สำเร็จ",
      result: response,
    });
  } catch (error) {
    res.status(500).send({
      status: "failed",
      code: 0,
      message: error.message,
    });
  }
};

export const updateManageLeave = async (req, res) => {
  try {
    // console.log('log',req.body.update_data);
    // console.log('log',req.body.Leave_history);

    // console.log('test');
    const update_quota = req.body.update_data;
    const update_history = req.body.Leave_history;


    const newName = update_quota.map(item => ({
      id: item.id,
      max: item.col_max,
      remain: item.col_remain,
      lastMax: item.col_lastMax,
      lastRemain: item.col_lastRemain,
    }));
    // console.log('newName', newName);

    const histories = update_history.leave_type_id.map((typeId, index) => ({
      emp_id: update_history.emp_id,
      leader_emp_id: update_history.leader_emp_id,
      leave_type_id: typeId,
      reason: update_history.reason[index],

      oldMax: update_history.oldMax[index],
      oldRemain: update_history.oldRemain[index],
      newMax: String(update_history.newMax[index]),
      newRemain: String(update_history.newRemain[index]),
      created_at: new Date(),
      create_by: update_history.create_by,
    }));
    // console.log('histories', histories);


    // กรอง undefined ออกหลัง map
    const cleanData = newName.map(item => {
      const clean = {};
      for (const key in item) {
        if (item[key] !== undefined) {
          clean[key] = item[key];
        }
      }
      return clean;
    });

    // console.log("cleanData", cleanData);

    const response = await new LeaveService().updateManageLeave(cleanData, histories);

    res.status(200).send({
      status: "success",
      code: 1,
      message: "สำเร็จ",
      result: response,
    });
  } catch (error) {
    res.status(500).send({
      status: "failed",
      code: 0,
      message: error.message,
    });
  }
};




export const HR_AddLeaveType = async (req, res) => {
  try {
    const { empId_newQuota, newQuota } = req.body;

    const newName = {
      emp_id: empId_newQuota,
      leave_type_id: newQuota.new_leaveTypeId,
      year: new Date().getFullYear(),
      max: newQuota.new_max * 8,
      remain: newQuota.new_remain * 8,
      lastMax: newQuota.new_lastMax * 8,
      lastRemain: newQuota.new_lastRemain * 8,
      created_at: new Date(),
    };

    const historyRecord = {
      emp_id: empId_newQuota,
      leader_emp_id: newQuota.leader_emp_id,
      leave_type_id: newQuota.new_leaveTypeId,
      reason: newQuota.remark || "เพิ่มสิทธิ์การลาใหม่",
      oldMax: 0,
      oldRemain: 0,
      newMax: newQuota.new_max * 8,
      newRemain: newQuota.new_remain * 8,
      created_at: new Date(),
      create_by: newQuota.created_by,
    };

    // console.log('newName', newName);
    // console.log('historyRecord', historyRecord);

    const response = await new LeaveService().HR_AddLeaveType(newName, historyRecord);

    res.status(200).send({
      status: "success",
      code: 1,
      message: "สำเร็จ",
      result: response,
    });
  } catch (error) {
    res.status(500).send({
      status: "failed",
      code: 0,
      message: error.message,
    });
  }
};


export const deleteLeaveType = async (req, res) => {
  try {
    // console.log(req.body);
    const { id, empID } = req.body;

    const response = await new LeaveService().deleteLeaveType(id, empID);

    res.status(200).send({
      status: "success",
      code: 1,
      message: "สำเร็จ",
      result: response,
    });
  } catch (error) {
    res.status(500).send({
      status: "failed",
      code: 0,
      message: error.message,
    });
  }
};

export const history = async (req, res) => {
  try {
    const response = await new LeaveService().history();

    res.status(200).send({
      status: "success",
      code: 1,
      message: "สำเร็จ",
      result: response,
    });
  } catch (error) {
    res.status(500).send({
      status: "failed",
      code: 0,
      message: error.message,
    });
  }
};