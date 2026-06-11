<template>
  <v-container>
    <h1 class="pb-2">จัดการสิทธิ์การลา</h1>
    <!-- ================== TOP SECTION ================== -->

    <v-card class="top-section">
      <!-- TAB HEADER -->
      <v-tabs v-model="tab" background-color="transparent" color="primary" slider-color="primary">
        <v-tab>จัดการสิทธิ์</v-tab>
        <v-tab>ประวัติการแก้ไข</v-tab>
      </v-tabs>

      <v-divider class="mb-6" />

      <!-- TAB CONTENT -->
      <v-tabs-items v-model="tab">
        <!-- TAB 1: จัดการสิทธิ์ -->
        <v-tab-item>
          <!-- SEARCH -->
          <v-row class="mb-4 align-center">
            <v-col cols="auto" class="d-flex align-center">
              <span>ค้นหาข้อมูลพนักงาน</span>
            </v-col>

            <v-col cols="12" md="3" class="d-flex align-center">
              <span class="mr-2">:</span>
              <v-text-field v-model="searchEmployeeId" placeholder="รหัสพนักงาน" outlined dense hide-details
                class="flex-grow-1" />
            </v-col>

            <v-col cols="auto">
              <v-btn color="primary" class="white--text" @click="searchEmployee()">
                ค้นหา
              </v-btn>
            </v-col>
          </v-row>

          <v-row v-if="selected_data" class="box_infomation">
            <v-col cols="12">
              <span class="mr-2 font-weight-bold">ข้อมูลพนักงาน</span>
            </v-col>

            <v-col cols="12" md="3" class="d-flex align-center">
              <span class="mr-2 font-weight-bold">รหัสพนักงาน</span>
              <span class="mr-2">:</span>
              <span class="mr-2">{{ selected_data.employeeId }}</span>
            </v-col>
            <v-col cols="12" md="3" class="d-flex align-center">
              <span class="mr-2 font-weight-bold">ชื่อ-นามสกุล</span>
              <span class="mr-2">:</span>
              <span class="mr-2">{{ selected_data.employeeName }}</span>
            </v-col>
            <v-col cols="12" md="3" class="d-flex align-center">
              <span class="mr-2 font-weight-bold">ตำแหน่ง</span>
              <span class="mr-2">:</span>
              <span class="mr-2">{{ selected_data.orgChartName }}</span>
            </v-col>
            <v-col cols="12" md="3" class="d-flex align-center">
              <span class="mr-2 font-weight-bold">ประเภทพนักงาน</span>
              <span class="mr-2">:</span>
              <span class="mr-2">-</span>
            </v-col>
          </v-row>

          <v-row class="mt-4">
            <v-col cols="auto" class="d-flex align-center">
              <span>สิทธิ์การลา</span>
            </v-col>

            <v-spacer />

            <v-col cols="auto">
              <v-btn :disabled="!selected_data" outlined color="primary" class="btn-primary"
                @click="showAddLeaveDialog = true">
                + เพิ่มสิทธิ์การลา
              </v-btn>
            </v-col>
            <v-col cols="auto">
              <v-btn color="primary" class="white--text" @click="updateLeaveItem()" :disabled="!selected_data">
                บันทึก
              </v-btn>
            </v-col>
          </v-row>

          <!-- ------------------------------------------ table ---------------------------------- -->
          <v-card class="table-section" elevation="1">
            <div class="table-wrapper">
              <v-data-table :headers="headers" :items="leaveItems" item-key="id" class="leave-datatable elevation-0"
                disable-pagination hide-default-footer hide-default-header>
                <!-- header -->
                <template v-slot:header>
                  <thead>
                    <tr class="table-header-main">
                      <th rowspan="2" style="width: 50px">ลำดับ</th>
                      <th rowspan="2" style="width: 110px">ประเภท</th>

                      <th colspan="3" class="align-center">
                        จำนวนวันสูงสุดที่โอนมา
                      </th>
                      <th colspan="3" class="align-center">โอนมาคงเหลือ</th>
                      <th colspan="3" class="align-center">
                        จำนวนวันสูงสุดปีนี้
                      </th>
                      <th colspan="3" class="align-center">ปีนี้คงเหลือ</th>

                      <th rowspan="2" style="width: 140px">เหตุผลการแก้ไข</th>
                      <th rowspan="2" style="width: 50px">จัดการ</th>
                    </tr>
                    <tr class="table-header-sub">
                      <th v-for="(label, i) in subHeaders" :key="i" style="width: 50px">
                        {{ label }}
                      </th>
                    </tr>
                  </thead>
                </template>

                <!-- ลำดับ -->
                <template v-slot:item.idx="{ index }">
                  <span>{{ index + 1 }}</span>
                </template>

                <!-- ประเภท -->
                <template v-slot:item.leaveType="{ item }">
                  <span class="leave-type-badge">{{ item.leaveType }}</span>
                </template>

                <!-- col_lastmax  -->
                <template v-slot:item.col_lastmax_Days="{ item }">
                  <input v-model.number="item.col_lastMax.days" type="number" class="time-input" readonly
                    @mousedown.prevent />
                </template>
                <template v-slot:item.col_lastmax_Hours="{ item }">
                  <input v-model.number="item.col_lastMax.hours" type="number" class="time-input" min="0" max="23"
                    readonly @mousedown.prevent />
                </template>
                <template v-slot:item.col_lastmax_Minutes="{ item }">
                  <input v-model.number="item.col_lastMax.minutes" type="number" class="time-input" min="0" max="59"
                    readonly @mousedown.prevent />
                </template>

                <!-- col_lastRemain -->
                <template v-slot:item.col_lastremain_Days="{ item }">
                  <input v-model.number="item.col_lastRemain.days" type="number" class="time-input" readonly
                    @mousedown.prevent />
                </template>
                <template v-slot:item.col_lastremain_Hours="{ item }">
                  <input v-model.number="item.col_lastRemain.hours" type="number" class="time-input" min="0" max="23"
                    readonly @mousedown.prevent />
                </template>
                <template v-slot:item.col_lastremain_Minutes="{ item }">
                  <input v-model.number="item.col_lastRemain.minutes" type="number" class="time-input" min="0" max="59"
                    readonly @mousedown.prevent />
                </template>

                <!-- col_max -->
                <template v-slot:item.col_max_Days="{ item }">
                  <input v-model.number="item.col_max.days" type="number" class="time-input" min="0"
                    @input="checkRemainLimit(item, 'current')" />
                </template>
                <template v-slot:item.col_max_Hours="{ item }">
                  <input v-model.number="item.col_max.hours" type="number" class="time-input" min="0" max="23"
                    @input="checkRemainLimit(item, 'current')" />
                </template>
                <template v-slot:item.col_max_Minutes="{ item }">
                  <input v-model.number="item.col_max.minutes" type="number" class="time-input" step="30" @input="
                    checkMinutes(item.col_max);
                  checkRemainLimit(item, 'current');
                  " />
                </template>

                <!-- col_remain -->
                <template v-slot:item.col_remain_Days="{ item }">
                  <input v-model.number="item.col_remain.days" type="number" class="time-input"
                    @input="checkRemainLimit(item, 'current')" />
                </template>
                <template v-slot:item.col_remain_Hours="{ item }">
                  <input v-model.number="item.col_remain.hours" type="number" class="time-input" min="0" max="23"
                    @input="checkRemainLimit(item, 'current')" />
                </template>
                <template v-slot:item.col_remain_Minutes="{ item }">
                  <input v-model.number="item.col_remain.minutes" type="number" class="time-input" step="30" @input="
                    checkMinutes(item.col_remain);
                  checkRemainLimit(item, 'current');
                  " />
                </template>

                <!-- เหตุผล -->
                <template v-slot:item.remark="{ item }">
                  <v-text-field v-model="item.remark" dense outlined hide-details placeholder="หมายเหตุ" />
                </template>

                <!-- อื่นๆ -->
                <template v-slot:item.action="{ item }">
                  <v-btn icon color="error" :disabled="!selected_data" @click="deleteLeaveItem(item.id)">
                    <v-icon>mdi-delete-outline</v-icon>
                  </v-btn>
                </template>
              </v-data-table>
            </div>
          </v-card>
        </v-tab-item>

        <!-- TAB 2: ประวัติการแก้ไข -->
        <v-tab-item>
          <div class="history-tab-content">
            <div class="filter-section">
              <v-row align="center" no-gutters class="filter-row">
                <v-col cols="auto" class="filter-label-col mr-1">
                  <span class="filter-label">ค้นหาพนักงาน :</span>
                </v-col>
                <v-col>
                  <v-text-field dense outlined hide-details class="filter-input" v-model="historyFilters.search" />
                </v-col>

                <v-col cols="auto" class="filter-label-col mr-1">
                  <span class="filter-label">บริษัท :</span>
                </v-col>
                <v-col>
                  <v-select dense outlined hide-details class="filter-select" :items="companyOptions"
                    v-model="historyFilters.company" />
                </v-col>

                <v-col cols="auto" class="filter-label-col mr-1">
                  <span class="filter-label">สังกัด :</span>
                </v-col>
                <v-col>
                  <v-select dense outlined hide-details class="filter-select" :items="departmentOptions"
                    v-model="historyFilters.department" />
                </v-col>
                <br />
              </v-row>
            </div>

            <v-col> </v-col>

            <div class="history-title-section">
              <h3 class="history-title">รายการประวัติการแก้ไข</h3>
            </div>

            <v-data-table :headers="historyHeaders" :items="filteredHistoryItems"
              class="elevation-0 custom-history-table" :items-per-page="10" hide-default-footer :page.sync="historyPage"
              @page-count="historyPageCount = $event">
              <template v-slot:item.index="{ index }">
                <span class="table-index">
                  {{ (historyPage - 1) * 10 + index + 1 }}
                </span>
              </template>

              <template v-slot:item.action_date="{ item }">
                <span style="color: #666; font-size: 13px">
                  {{ item.formatted_date }}
                </span>
              </template>

              <template v-slot:item.actions="{ item }">
                <v-btn color="#2d62ed" dark small depressed class="view-detail-btn"
                  @click="openShowHistoryDetailDialog(item)">
                  <v-icon left size="16">mdi-eye</v-icon>
                  รายละเอียด
                </v-btn>
              </template>
            </v-data-table>

            <div class="pagination-wrapper" v-if="historyPageCount > 1">
              <v-pagination v-model="historyPage" :length="historyPageCount" :total-visible="7" color="#2d62ed"
                class="custom-pagination"></v-pagination>
            </div>
          </div>
        </v-tab-item>
      </v-tabs-items>
    </v-card>

    <!-- History Detail Dialog -->
    <v-dialog v-model="showHistoryDetailDialog" max-width="800px" persistent>
      <v-card class="HRhistory-detail-card">
        <v-card-title class="HRhistory-header">
          <span class="HRhistory-title">รายละเอียด</span>
          <v-spacer />
          <v-btn icon @click="showHistoryDetailDialog = false" class="HRhistory-close-btn">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>

        <v-card-text class="HRhistory-content">
          <div class="HRhistory-section">
            <h3 class="HRhistory-section-title">ข้อมูลพนักงาน</h3>
            <v-row dense>
              <v-col cols="12" md="6" class="py-2">
                <div class="HRhistory-info-row">
                  <span class="HRhistory-label">ชื่อ-นามสกุล</span>
                  <span class="HRhistory-separator">:</span>
                  <span class="HRhistory-value">{{
                    selectedHistoryDetail.employeeName
                  }}</span>
                </div>
              </v-col>
              <v-col cols="12" md="6" class="py-2">
                <div class="HRhistory-info-row">
                  <span class="HRhistory-label">รหัสพนักงาน</span>
                  <span class="HRhistory-separator">:</span>
                  <span class="HRhistory-value">{{
                    selectedHistoryDetail.employeeId
                  }}</span>
                </div>
              </v-col>

              <v-col cols="12" md="6" class="py-2">
                <div class="HRhistory-info-row">
                  <span class="HRhistory-label">ตำแหน่ง</span>
                  <span class="HRhistory-separator">:</span>
                  <span class="HRhistory-value">{{
                    selectedHistoryDetail.position
                  }}</span>
                </div>
              </v-col>
              <v-col cols="12" md="6" class="py-2">
                <div class="HRhistory-info-row">
                  <span class="HRhistory-label">วันที่เริ่มงาน</span>
                  <span class="HRhistory-separator">:</span>
                  <span class="HRhistory-value">{{
                    selectedHistoryDetail.startwork
                  }}</span>
                </div>
              </v-col>

              <v-col cols="12" md="6" class="py-2">
                <div class="HRhistory-info-row">
                  <span class="HRhistory-label">ชื่อหัวหน้า</span>
                  <span class="HRhistory-separator">:</span>
                  <span class="HRhistory-value">{{
                    selectedHistoryDetail.leadername
                  }}</span>
                </div>
              </v-col>
              <v-col cols="12" md="6" class="py-2">
                <div class="HRhistory-info-row">
                  <span class="HRhistory-label">รหัสหัวหน้า</span>
                  <span class="HRhistory-separator">:</span>
                  <span class="HRhistory-value">{{
                    selectedHistoryDetail.leaderid
                  }}</span>
                </div>
              </v-col>
            </v-row>
          </div>

          <div class="HRhistory-section">
            <h3 class="HRhistory-section-title">ผู้ดำเนินการ</h3>
            <v-row dense>
              <v-col cols="12" class="py-2">
                <div class="HRhistory-info-row long-label">
                  <span class="HRhistory-label">วันที่ทำรายการ</span>
                  <span class="HRhistory-separator">:</span>
                  <span class="HRhistory-value">{{
                    selectedHistoryDetail.transactionDate
                  }}</span>
                </div>
                <div class="HRhistory-info-row long-label">
                  <span class="HRhistory-label">HR ผู้ทำรายการ</span>
                  <span class="HRhistory-separator">:</span>
                  <span class="HRhistory-value">{{
                    selectedHistoryDetail.modifier
                  }}</span>
                </div>
              </v-col>
            </v-row>
          </div>

          <div class="HRhistory-section">
            <h3 class="HRhistory-section-title">รายละเอียดการแก้ไข</h3>
            <div class="HRhistory-box">
              <div class="HRhistory-box-item">
                <span class="HRhistory-label-gray">ประเภทการลา:</span>
                <span class="HRhistory-value-bold">{{
                  selectedHistoryDetail.leavetypename
                }}</span>
              </div>
              <div class="HRhistory-box-item">
                <span class="HRhistory-label-gray">เหตุผลการแก้ไข:</span>
                <span class="HRhistory-value-medium">{{
                  selectedHistoryDetail.Reason
                }}</span>
              </div>
              <div class="HRhistory-stats">
                <div class="stat-unit">
                  <span class="HRhistory-label-gray">สิทธิ์การลา:</span>
                  <span class="HRhistory-value-bold">{{ selectedHistoryDetail.newRemain_amount }}
                  </span>
                </div>
                <div class="stat-unit ml-10">
                  <span class="HRhistory-label-gray">ปัจจุบัน:</span>
                  <span class="HRhistory-value-bold">{{
                    selectedHistoryDetail.newMax_amount
                  }}</span>
                </div>
              </div>
            </div>
          </div>

          <div class="HRhistory-footer">
            <v-btn outlined color="#0863b6" class="HRhistory-btn-close" @click="showHistoryDetailDialog = false">
              ปิด
            </v-btn>
          </div>
        </v-card-text>
      </v-card>
    </v-dialog>

    <!-- --------------------------dialog -------------------------------->
    <!-- Add Leave Dialog -->
    <v-dialog v-model="showAddLeaveDialog" max-width="520px">
      <v-card>
        <!-- Header -->
        <v-card-title class="dialog-header px-5 py-3">
          <span class="dialog-title">เพิ่มสิทธิ์การลา</span>
          <v-spacer />
          <v-btn icon color="#0863B6" @click="clearFormDailog">
            <v-icon>mdi-close</v-icon>
          </v-btn>
        </v-card-title>

        <v-card-text class="mt-4 px-6">
          <!-- ประเภทลา -->
          <v-row align="center" class="mb-3">
            <v-col cols="4" class="label-col">
              <span>ประเภทลา</span><span>:</span>
            </v-col>
            <v-col cols="8">
              <v-select outlined dense hide-details :items="leaveTypeOptions" v-model="newLeave.new_leaveType"
                placeholder="ประเภทการลา" @change="onLeaveTypeChange" />
            </v-col>
          </v-row>

          <!-- ใช้ input readonly -->
          <v-row v-for="item in ReadonlyFields" :key="item.label" align="center" class="mb-3">
            <v-col cols="4" class="label-col">
              <span>{{ item.label }}</span><span>:</span>
            </v-col>
            <v-col cols="8">
              <input class="readonly-input" type="number" :value="item.value" readonly />
            </v-col>
          </v-row>

          <!-- ปี -->
          <v-row align="center" class="mb-4">
            <v-col cols="4" class="label-col">
              <span>ปี</span><span>:</span>
            </v-col>
            <v-col cols="8">
              <input class="readonly-input" :value="newLeave.newLeave_year" readonly />
            </v-col>
          </v-row>

          <!-- เหตุผลการแก้ไข -->
          <v-row align="start" class="mb-3">
            <v-col cols="4" class="label-col pt-2">
              <span>เหตุผล</span><span>:</span>
            </v-col>
            <v-col cols="12" md="8">
              <v-textarea v-model="newLeave.remark" outlined dense hide-details placeholder="ระบุเหตุผลการเพิ่มสิทธิ์"
                rows="3" />
            </v-col>
          </v-row>
        </v-card-text>

        <v-card-actions class="justify-center pb-5 px-6">
          <v-btn outlined color="primary" min-width="100" @click="clearFormDailog">
            ยกเลิก
          </v-btn>
          <v-btn color="primary" class="white--text ml-4" min-width="100" @click="addNewLeave()">
            บันทึก
          </v-btn>
        </v-card-actions>
      </v-card>
    </v-dialog>
  </v-container>
</template>

<script>
export default {
  data() {
    return {
      //-----------------------------------------------get user data------------------------------------------------
      user: {},

      //-----------------------------------------tab-----------------------------------

      tab: null,
      //-----------------------------------------search------------------------------------
      searchEmployeeId: "",

      showAddLeaveDialog: false,

      newLeave: {
        empId_newQuota: "",

        new_leaveType: "", // เก็บ name_th ที่เลือก
        new_leaveTypeId: null, // เก็บ id ของประเภทที่เลือก

        // เก็บเป็นชั่วโมงเพียวๆ
        new_lastMax: 0, // สิทธิ์ที่โอนมาทั้งหมด
        new_lastRemain: 0, // โอนมาคงเหลือ
        new_max: 0, // สิทธิ์ในปีนี้
        new_remain: 0, // สิทธิ์ปีนี้คงเหลือ

        newLeave_year: new Date().getFullYear() + 543,
        remark: "",
      },

      //-----------------------------------------table------------------------------------
      headers: [
        { text: "ลำดับ", value: "idx" },
        { text: "ประเภท", value: "leaveType" },

        { text: "วัน", value: "col_lastmax_Days" },
        { text: "ชม", value: "col_lastmax_Hours" },
        { text: "นาที", value: "col_lastmax_Minutes" },

        { text: "วัน", value: "col_lastremain_Days" },
        { text: "ชม", value: "col_lastremain_Hours" },
        { text: "นาที", value: "col_lastremain_Minutes" },

        { text: "วัน", value: "col_max_Days" },
        { text: "ชม", value: "col_max_Hours" },
        { text: "นาที", value: "col_max_Minutes" },

        { text: "วัน", value: "col_remain_Days" },
        { text: "ชม", value: "col_remain_Hours" },
        { text: "นาที", value: "col_remain_Minutes" },

        { text: "เหตุผล", value: "remark" },
        { text: "อื่นๆ", value: "action" },
      ],
      subHeaders: [
        "วัน",
        "ชม",
        "นาที",
        "วัน",
        "ชม",
        "นาที",
        "วัน",
        "ชม",
        "นาที",
        "วัน",
        "ชม",
        "นาที",
      ],

      leaveList: [],
      selected_data: null,
      leaveItems: [],
      //--------------------------------------dialog create------------------------------------
      datatype_all: [],

      Leave_history: [],
      originalLeaveItems: [],

      selected: 0,
      update_data: [],
      //-------------------------------------history------------------------------------

      // --- History Tab Data ---
      historyFilters: {
        search: "",
        company: "ทั้งหมด",
        department: "ทั้งหมด",
      },
      historyPage: 1,
      historyPageCount: 0,
      companyOptions: ["ทั้งหมด"],
      departmentOptions: ["ทั้งหมด"],

      // หัวตารางสำหรับ v-data-table
      historyHeaders: [
        {
          text: "ลำดับ",
          value: "index",
          sortable: false,
          align: "center",
          width: 60,
        },
        {
          text: "รหัสพนักงาน",
          value: "emp_id",
          align: "center",
        },
        {
          text: "ชื่อพนักงาน",
          value: "employee_name",
          width: 180,
        },
        {
          text: "บริษัท",
          value: "company",
          align: "center",
        },
        {
          text: "สังกัด",
          value: "department",
          width: 80,
        },
        {
          text: "ชื่อผู้ดำเนินการ",
          value: "operator_name",
          width: 140,
        },
        {
          text: "วันที่แก้ไข",
          value: "action_date",
          width: 130,
          align: "center",
        },
        {
          text: "จัดการ",
          value: "actions",
          sortable: false,
          align: "center",
          width: 150,
        },
      ],
      historyItems: [],

      selectedHistoryDetail: {
        employeeName: "",
        employeeId: "",
        position: "",
        // department: '',
        // company: '',
        startwork: "",
        leadername: "",
        leaderid: "",
        transactionDate: "",
        modifier: "",
        leavetypename: "",
        Reason: "",
        newRemain_amount: 0,
        newMax_amount: 0,
      },
      showHistoryDetailDialog: false,
    };
  },
  methods: {
    //-----------------------------------------------get user data------------------------------------------------
    getUserData() {
      const user = localStorage.getItem("currentUser");
      if (user) {
        this.user = JSON.parse(user);
        console.log("user", this.user);
      } else {
        console.warn("ยังไม่มีข้อมูลผู้ใช้ใน localStorage");
      }
    },

    //--------------------------------------------------searchEmployee----------------------------------------
    async searchEmployee() {
      await this.fetchHistoryData();
      await this.get_HR_LeavedataTable();
      const emp = this.leaveList.find(
        (e) => String(e.employeeId) === String(this.searchEmployeeId)
      );

      if (!emp) {
        this.settable_default();
        this.selected_data = null;
        return;
      }

      this.selected_data = emp;

      this.leaveItems = emp.leaveList.map((leave, index) => ({
        id: leave.quotaID,
        idx: index + 1,
        leaveType: leave.leaveType,
        leavetype_id: leave.leavetype_id,
        amount: leave.amount,
        max_carry: leave.max_carry,

        oldMax: leave.max,
        oldRemain: leave.remain,
        oldlastMax: leave.lastMax,
        oldlastRemain: leave.lastRemain,

        col_lastMax: this.convertHoursToTime(leave.lastMax),
        col_lastRemain: this.convertHoursToTime(leave.lastRemain),
        col_max: this.convertHoursToTime(leave.max),
        col_remain: this.convertHoursToTime(leave.remain),

        remark: "",
      }));
      this.originalLeaveItems = JSON.parse(JSON.stringify(this.leaveItems));
      console.log("leaveItems", this.leaveItems);
    },
    //----------------------------------get data----------------------------------------

    async getLeaveTypes() {
      try {
        const res = await this.$axios.$post("/leave-type/getLeaveTypes");

        if (res.code === 1) {
          this.datatype_all = res.result.filter(
            (item) => item.is_deleted === 0
          );
          console.log(this.datatype_all);
        }

        console.log("datatype_all", this.datatype_all);
      } catch (error) {
        this.$swal({
          icon: "error",
          title: "เกิดข้อผิดพลาด",
          text: error.message,
          confirmButtonText: "ปิด",
        });
      }
    },

    async get_HR_LeavedataTable() {
      try {
        // this.$Notiflix.loadingWithWord('กำลังโหลดข้อมูล...')
        const employeeRes = await this.$axios.$post(
          "/leave-type/get_All_employee"
        );

        //leaveqouta
        const leaveqoutaRes = await this.$axios.$post(
          "/Leave-type/get_HR_LeavedataTable"
        );

        if (employeeRes.code === 1 && leaveqoutaRes.code === 1) {
          const employees = employeeRes.result;
          const leaves = leaveqoutaRes.result;
          // console.log("employees", employees);
          // console.log("leaves", leaves);

          this.leaveList = employees.map((emp) => {
            const empqoutaLeaves = leaves.filter((leave) => {
              return String(leave.empID).trim() === String(emp.id).trim();
            });

            return {
              employeeId: emp.id,
              employeeName: emp.employeeName,
              orgChartName: emp.orgChartName,
              employerID: emp.employer,
              leaveList: empqoutaLeaves.map((leave) => ({
                quotaID: leave.quotaID,
                leaveType: leave.name_th,
                lastMax: leave.lastMax,
                lastRemain: leave.lastRemain,
                max: leave.max,
                remain: leave.remain,
                leavetype_id: leave.id,
                amount: leave.amount,
                max_carry: leave.max_carry,
              })),
            };
          });

          // this.$Notiflix.remove()
          // console.log("leaveList", this.leaveList);
        }
        // this.$Notiflix.remove()
      } catch (error) {
        // this.$Notiflix.remove()
        console.error("Error:", error);
        this.$swal({
          icon: "error",
          title: "เกิดข้อผิดพลาด",
          text: error.message,
          confirmButtonText: "ปิด",
        });
      }
    },

    //--------------------------------------------------table----------------------------------------

    convertHoursToTime(value) {
      if (value == null || value === "")
        return { days: 0, hours: 0, minutes: 0 };

      const hoursFull = Math.floor(parseFloat(value));
      const days = Math.floor(hoursFull / 8);
      const hours = hoursFull % 8;

      const fraction = parseFloat(value) - hoursFull;
      const minutes = Math.round(fraction * 60);

      return { days, hours, minutes };
    },

    settable_default() {
      this.leaveItems = this.datatype_all.map((type, index) => ({
        id: null,
        idx: index + 1,
        leaveType: type.name_th,

        col_lastMax: { days: 0, hours: 0, minutes: 0 },
        col_lastRemain: { days: 0, hours: 0, minutes: 0 },
        col_max: { days: 0, hours: 0, minutes: 0 },
        col_remain: { days: 0, hours: 0, minutes: 0 },

        remark: "",
      }));
    },

    //---------------------------------------------------ของT----------------------------------------
    checkMinutes(timeObj) {
      if (timeObj.minutes >= 60) {
        timeObj.minutes = 0;
      } else if (timeObj.minutes < 0) {
        timeObj.minutes = 30;
      }
    },

    checkRemainLimit(item, type) {
      let maxObj, remainObj, limitVal;
      if (type === "last") {
        maxObj = item.col_lastMax;
        remainObj = item.col_lastRemain;
        limitVal = parseFloat(item.max_carry);
      } else {
        maxObj = item.col_max;
        remainObj = item.col_remain;
        limitVal = parseFloat(item.amount);
      }

      // --- Check Max กับ Limit ---
      const currentMaxHours =
        maxObj.days * 8 + maxObj.hours + maxObj.minutes / 60;

      //แปลง limitVal ให้เป็นชั่วโมง
      const limitHours = !isNaN(limitVal) ? limitVal * 8 : Infinity;

      if (currentMaxHours > limitHours) {
        const limitTime = this.convertHoursToTime(limitHours);
        console.log("limitTime", limitTime);

        maxObj.days = limitTime.days;
        maxObj.hours = limitTime.hours;
        maxObj.minutes = limitTime.minutes;

        this.$swal({
          icon: "warning",
          title: "แจ้งเตือน",
          text: `จำนวนวันสูงสุดไม่สามารถเกินสิทธิ์ได้ (${limitVal} วัน)`,
          confirmButtonText: "ตกลง",
          scrollbarPadding: false,
          didOpen: (popup) => {
            popup.style.borderRadius = "35px";
          },
        });
      }
      // --------------------------

      const maxMinutes =
        maxObj.days * 8 * 60 + maxObj.hours * 60 + maxObj.minutes;
      const remainMinutes =
        remainObj.days * 8 * 60 + remainObj.hours * 60 + remainObj.minutes;

      if (remainMinutes > maxMinutes) {
        remainObj.days = maxObj.days;
        remainObj.hours = maxObj.hours;
        remainObj.minutes = maxObj.minutes;

        this.$swal({
          icon: "warning",
          title: "แจ้งเตือน",
          text: "จำนวนคงเหลือไม่สามารถเกินจำนวนสูงสุดได้",
          confirmButtonText: "ตกลง",
          scrollbarPadding: false,
          didOpen: (popup) => {
            popup.style.borderRadius = "35px";
          },
        });
      }
    },

    //----------------------------------------dialog---------------------------------------------------

    async addNewLeave() {
      const confirm = await this.$swal.fire({
        icon: "question",
        title: "ยืนยันการเพิ่มข้อมูล",
        text: "คุณต้องการเพิ่มข้อมูลใช่หรือไม่ ?",
        showCancelButton: true,
        confirmButtonText: "ยืนยัน",
        cancelButtonText: "ยกเลิก",
        reverseButtons: true,
        scrollbarPadding: false,
        didOpen: (popup) => {
          popup.style.borderRadius = "35px";
        },
      });

      if (!confirm.isConfirmed) return;

      const NewLeaveQuota = {
        empId_newQuota: this.selected_data.employeeId,
        newQuota: {
          ...this.newLeave,
          created_by: this.user.id,
          leader_emp_id: this.selected_data.employerID,
        },
      };

      console.log("NewLeaveQuota", NewLeaveQuota);

      try {
        let res = await this.$axios.$post(
          "/leave-type/HR_AddLeaveType",
          NewLeaveQuota
        );

        if (res.code === 1) {
          this.searchEmployee();

          // ต้อง update originalLeaveItems ตอนเช็ค update จะมีอันใหม่เพิ่มเข้ามา
          this.originalLeaveItems = JSON.parse(JSON.stringify(this.leaveItems));

          await this.$swal.fire({
            icon: "success",
            title: "สำเร็จ",
            text: "เพิ่มข้อมูลเรียบร้อยแล้ว",
            confirmButtonText: "ตกลง",
            timer: 2000,
            reverseButtons: true,
            scrollbarPadding: false,
            didOpen: (popup) => {
              popup.style.borderRadius = "35px";
            },
          });
          this.clearFormDailog();
        }
      } catch (error) {
        this.$swal({
          icon: "error",
          title: "เกิดข้อผิดพลาด",
          text: error.message,
          confirmButtonText: "ปิด",
          reverseButtons: true,
          scrollbarPadding: false,
          didOpen: (popup) => {
            popup.style.borderRadius = "35px";
          },
        });
      }
    },

    onLeaveTypeChange() {
      if (this.newLeave.new_leaveType) {
        // หา object ที่มี name_th ตรงกับที่เลือกจาก v-select
        this.selected = this.datatype_all.find(
          (item) => item.name_th === this.newLeave.new_leaveType
        );

        if (this.selected) {
          // เก็บ id ของประเภทการลานั้นๆ
          this.newLeave.new_leaveTypeId = this.selected.id;

          // ดึง max_carry และ amount จากประเภทการลานั้นๆ มาเซ็ต
          this.newLeave.new_remain = this.selected.amount;
          this.newLeave.new_max = this.selected.amount;
        }
      } else {
        // ถ้าไม่ได้เลือก ให้รีเซ็ตค่า
        this.newLeave.new_leaveTypeId = null;
        this.newLeave.new_max = 0;
        this.newLeave.new_remain = 0;
      }
    },

    clearFormDailog() {
      this.newLeave = {
        new_leaveType: "",
        new_leaveTypeId: null,
        new_lastMax: 0,
        new_lastRemain: 0,
        new_remain: 0,
        newLeave_year: new Date().getFullYear() + 543,
        remark: "",
      };
      this.showAddLeaveDialog = false;
    },

    async deleteLeaveItem(id) {
      const confirm = await this.$swal.fire({
        icon: "warning",
        title: "ยืนยันการลบ",
        text: "คุณต้องการลบสิทธิ์การลานี้ใช่หรือไม่?",
        showCancelButton: true,
        confirmButtonText: "ยืนยัน",
        cancelButtonText: "ยกเลิก",
        confirmButtonColor: "#d33",
        reverseButtons: true,
        scrollbarPadding: false,
        didOpen: (popup) => {
          popup.style.borderRadius = "35px";
        },
      });

      if (!confirm.isConfirmed) return;

      try {
        // ส่งข้อมูลผ่าน data object
        let res = await this.$axios.$delete("/leave-type/deleteLeaveType", {
          data: {
            id: id,
            empID: this.selected_data.employeeId,
          },
        });

        if (res.code === 1) {
          // ลบออกจาก leaveItems หลังจาก API สำเร็จ
          this.leaveItems = this.leaveItems.filter((l) => l.id !== id);

          // อัพเดท originalLeaveItems ด้วย
          this.originalLeaveItems = JSON.parse(JSON.stringify(this.leaveItems));

          // this.searchEmployee()

          await this.$swal.fire({
            icon: "success",
            title: "สำเร็จ",
            text: "ลบข้อมูลเรียบร้อยแล้ว",
            confirmButtonText: "ตกลง",
            timer: 2000,
            scrollbarPadding: false,
            didOpen: (popup) => {
              popup.style.borderRadius = "35px";
            },
          });
        }
      } catch (error) {
        console.error("Error:", error);
        this.$swal.fire({
          icon: "error",
          title: "เกิดข้อผิดพลาด",
          text: error.message || "ไม่สามารถลบข้อมูลได้",
          confirmButtonText: "ปิด",
          scrollbarPadding: false,
          didOpen: (popup) => {
            popup.style.borderRadius = "35px";
          },
        });
      }
    },

    async updateLeaveItem() {
      const test = await this.$swal({
        title: "คุณต้องการแก้ไขข้อมูลใช่หรือไม่?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonColor: "#3085d6",
        confirmButtonText: "ยืนยัน",
        cancelButtonText: "ยกเลิก",
        reverseButtons: true,
        scrollbarPadding: false,
        didOpen: (popup) => {
          popup.style.borderRadius = "35px";
        },
      });

      if (!test.isConfirmed) return;

      // ตรวจสอบการแก้ไข
      const changes = this.CheckUpdate(this.leaveItems);

      // แปลง วัน นาที เป็นชั่วโมง
      this.update_data = this.toTotalHours(changes);

      // ใช้ setdata เตรียมข้อมูลใน Leave_history
      this.getdata_Leave_history(this.update_data);

      try {
        const updateLeave = {
          update_data: this.update_data,
          Leave_history: this.Leave_history,
        };

        const res = await this.$axios.$post(
          "/leave-type/updateManageLeave",
          updateLeave
        );

        if (res.code === 1) {
          this.searchEmployee();
          await this.$swal({
            icon: "success",
            title: "บันทึกสำเร็จ",
            text: "แก้ไขประเภทการลาเรียบร้อยแล้ว",
            confirmButtonText: "ตกลง",
            scrollbarPadding: false,
            timer: 2000,
            didOpen: (popup) => {
              popup.style.borderRadius = "35px";
            },
          });
        }
      } catch (err) {
        this.$swal({
          icon: "error",
          title: "เกิดข้อผิดพลาด",
          text: res.message || "ไม่สามารถบันทึกข้อมูลได้",
          confirmButtonText: "ปิด",
        });
      }
    },

    CheckUpdate(updateDATA) {
      const changes = [];
      console.log("DATA beforeUpdate", updateDATA);
      // const timeKeys = ['col_lastMax', 'col_lastRemain', 'col_max', 'col_remain']

      // updateDATA = leaveItems
      updateDATA.forEach((item_change, index) => {
        // ใส่ index จะได้ index เดียวกันกับตัวจะที่เช็ค
        const original = this.originalLeaveItems[index];
        const diff = {};

        Object.keys(item_change).forEach((key) => {
          // ถ้าใน item_change มี key ที่อยู่ใน timeKeys
          // เช็ค item_change type ว่าเป็น obj ไหม ถ้าใช่ให้เช็คค่าด้านในด้วย
          if (
            typeof item_change[key] === "object" &&
            item_change[key] !== null
          ) {
            const isSame =
              JSON.stringify(item_change[key]) ===
              JSON.stringify(original[key]);

            if (!isSame) {
              diff[key] = item_change[key];
            }
            // else นี้เช็ค key อื่นๆ (remark, idx, leaveType)
          } else if (item_change[key] !== original[key]) {
            diff[key] = item_change[key];
          }
        });

        // เก็บ id ที่มีการแก้ไขทุกครั้ง
        if (Object.keys(diff).length > 0) {
          diff.id = item_change.id;
          changes.push(diff);
        }
      });
      console.log("DATA(field) afterUpdate", changes);
      return changes;
    },

    // ไว้แปลง change กลับเป็นชั่วโมง
    toTotalHours(timeArray) {
      const totalHours = [];

      timeArray.map((item) => {
        console.log("item", item);
        const cal_Hours = {};

        Object.keys(item).forEach((key) => {
          if (typeof item[key] === "object" && item[key] !== null) {
            item[key] =
              item[key].days * 8 + item[key].hours + item[key].minutes / 60;
            cal_Hours[key] = item[key];
          } else {
            cal_Hours[key] = item[key];
          }
        });
        return totalHours.push(cal_Hours);
      });

      return totalHours;
    },

    getdata_Leave_history(check_id) {
      const updateMap = this.update_data.reduce((acc, item) => {
        acc[item.id] = item;
        return acc;
      }, {});

      const result = check_id.map((item) => {
        const data = this.leaveItems.find(
          (d) => String(d.id).trim() === String(item.id).trim()
        );

        const update = updateMap[item.id] || {};

        return {
          id: item.id,
          type_id: data.leavetype_id,
          reason: data.remark,

          oldMax: data.oldMax,
          oldRemain: data.oldRemain,

          newMax: update.col_max ?? data.oldMax,
          newRemain: update.col_remain ?? data.oldRemain,

          // oldlastMax: data.oldlastMax,
          // oldlastRemain: data.oldlastRemain,

          // newlastMax: update.col_lastMax ?? data.oldlastMax,
          // newlastRemain: update.col_lastRemain ?? data.oldlastRemain,
        };
      });

      this.Leave_history = {
        emp_id: this.selected_data.employeeId,
        leader_emp_id: this.selected_data.employerID,

        leave_type_id: result.map((r) => r.type_id),
        reason: result.map((r) => r.reason),

        oldMax: result.map((r) => r.oldMax),
        oldRemain: result.map((r) => r.oldRemain),
        newMax: result.map((r) => r.newMax),
        newRemain: result.map((r) => r.newRemain),

        // oldlastMax: result.map(r => r.oldlastMax),
        // oldlastRemain: result.map(r => r.oldlastRemain),
        // newlastMax: result.map(r => r.newlastMax),
        // newlastRemain: result.map(r => r.newlastRemain),

        create_by: this.user.id,
      };

      // console.log("getdata_Leave_history", this.Leave_history)
    },

    //--------------------------------history-------------------------------------
    async fetchHistoryData() {
      try {
        const response = await this.$axios.$get("/leave-type/history");

        console.log("Response from API:", response); // เช็คดูข้อมูลใน Console

        const historyData = response.result || [];

        // 1. แปลงข้อมูลและจัดรูปแบบวันที่
        this.historyItems = historyData.map((item) => ({
          ...item,
          formatted_date: this.$formatDate(item.action_date),
        }));
        // 2. ดึงรายชื่อบริษัท (ไม่ซ้ำกัน)
        // .map -> ดึงเฉพาะชื่อบริษัท
        // .filter -> กันค่าว่างหรือ null
        // new Set -> ตัดตัวซ้ำออก
        const companies = [
          ...new Set(
            this.historyItems.map((item) => item.company).filter((c) => c)
          ),
        ];
        this.companyOptions = ["ทั้งหมด", ...companies.sort()];

        // 3. ดึงรายชื่อสังกัด (ไม่ซ้ำกัน)
        const departments = [
          ...new Set(
            this.historyItems.map((item) => item.department).filter((d) => d)
          ),
        ];
        this.departmentOptions = ["ทั้งหมด", ...departments.sort()];
      } catch (error) {
        console.error("Error fetching history:", error);
      }
    },

    formattime() {
      this.DataprogressLeave.forEach((item) => {
        // สมมติว่า item.newRemain_amount คือ "นาที"
        // เราจะสร้าง property ใหม่ที่เก็บค่าที่แปลงแล้ว
        item.formatted_newRemain_amount = this.convertHours(
          item.newRemain_amount
        );
        item.formatted_newMax_amount = this.convertHours(item.newMax_amount);
        console.log("DataprogressLeave", this.DataprogressLeave);
      });
    },

    convertHours(value) {
      if (value == null) return "-";

      const hoursFull = Math.floor(value); // ชั่วโมงเต็ม
      const days = Math.floor(hoursFull / 8); // วัน
      const hours = hoursFull % 8; // ชั่วโมงที่เหลือ

      const fraction = value - hoursFull;
      const minutes = Math.round(fraction * 60); // นาที

      let temp = [];

      if (days > 0) temp.push(`${days} วัน`);
      if (hours > 0) temp.push(`${hours} ชม.`);
      if (minutes > 0) temp.push(`${minutes} นาที`);

      // ถ้าไม่มีอะไรเลย เช่น value = 0 → แสดง 0 ชม.
      if (temp.length === 0) return "0 วัน.";

      return temp.join(" ");
    },

    openShowHistoryDetailDialog(item) {
      console.log("Item clicked:", item);

      this.selectedHistoryDetail = {
        employeeName: item.employee_name || "-",
        employeeId: item.emp_id || "-",
        position: item.position || "-",
        startwork: this.$formatDate(item.startwork),
        leadername: item.leader_name || "-",
        leaderid: item.leader_id || "-",
        transactionDate: item.formatted_date || "-",
        modifier: item.operator_name || "-",
        leavetypename: item.leave_type_name || "-",
        Reason: item.reason || "-",
        // newRemain_amount: item.formatted_newRemain_amount || '0 วัน 0 ชม.',
        // newMax_amount: item.formatted_newMax_amount || '0 วัน 0 ชม.'

        newRemain_amount: this.convertHours(item.newRemain_amount),
        newMax_amount: this.convertHours(item.newMax_amount),
      };
      this.showHistoryDetailDialog = true;
    },
  },
  mounted() {
    //----------------------get_user_data--------------------
    this.getUserData();

    //-----------------------getgetLeaveTypes----------------
    this.getLeaveTypes().then(() => {
      this.settable_default();
    });

    //----------------------get_data_leaveitem--------------------
    this.get_HR_LeavedataTable();

    //----------------------history--------------------
    this.fetchHistoryData();
  },
  computed: {
    //-----------------------------------dialog create---------------------------------------
    // เอาไว้ทำvselect
    leaveTypeOptions() {
      // ถ้ายังไม่ได้เลือกพนักงาน ให้แสดงทั้งหมด
      if (!this.selected_data) {
        return this.datatype_all.map((item) => item.name_th);
      }

      // ลงไปเอามาว่ามีอะไรบ้างของคนนั้นๆ
      const existingLeaveTypes = this.leaveItems.map((item) => item.leaveType);

      // ดึงประเภทการลาทั้งหมด ถ้า name_th ไม่มีใน existingLeaveTypes ให้เอามาแสดง
      return this.datatype_all
        .filter((item) => !existingLeaveTypes.includes(item.name_th))
        .map((item) => item.name_th);
    },
    ReadonlyFields() {
      return [
        { label: "สิทธิ์ที่โอนมา", value: this.newLeave.new_lastMax },
        { label: "โอนมาคงเหลือ", value: this.newLeave.new_lastRemain },
        { label: "สิทธิ์ในปีนี้", value: this.newLeave.new_max },
        { label: "สิทธิ์ปีนี้คงเหลือ", value: this.newLeave.new_remain },
      ];
    },

    //-----------------------------------dialog history---------------------------------------

    filteredHistoryItems() {
      return this.historyItems.filter((item) => {
        // 1. กรองจากช่องค้นหา (ชื่อ หรือ รหัสพนักงาน)
        const searchText = this.historyFilters.search.toLowerCase().trim();
        const matchesSearch =
          !searchText ||
          (item.employee_name &&
            item.employee_name.toLowerCase().includes(searchText)) ||
          (item.emp_id &&
            item.emp_id.toString().toLowerCase().includes(searchText));

        // 2. กรองจากบริษัท (ถ้าเลือก 'ทั้งหมด' ให้ผ่านหมด)
        const selectedCompany = this.historyFilters.company;
        const matchesCompany =
          selectedCompany === "ทั้งหมด" || item.company === selectedCompany;

        // 3. กรองจากสังกัด
        const selectedDept = this.historyFilters.department;
        const matchesDept =
          selectedDept === "ทั้งหมด" || item.department === selectedDept;

        // ต้องผ่านเงื่อนไขทั้ง 3 ข้อถึงจะแสดง
        return matchesSearch && matchesCompany && matchesDept;
      });
    },
  },
};
</script>

<style scoped>
/* ==================== TOP SECTION ==================== */
.top-section {
  background: white;
  padding: 25px !important;
  border-radius: 20px;
  margin-top: 10px;
  overflow: hidden;
}

/*  ==================== box_infomation ==================== */
.box_infomation {
  margin: 10px;
  background-color: rgba(231, 231, 231, 0.3);
  padding: 20px;
  border-radius: 20px;
  border: 1px solid rgb(121, 121, 121);
}

/* ==================== TABLE SECTION ==================== */
.table-section {
  border-radius: 12px;
  overflow: hidden;
  margin-top: 24px;
}

.table-wrapper {
  overflow-x: auto;
  overflow-y: hidden;
}

.leave-datatable {
  font-size: 13px;
}

.table-header-main {
  background: linear-gradient(135deg, #4a90e2 0%, #357abd 100%);
  color: white;
  height: 45px;
}

.table-header-main th {
  padding: 10px 6px !important;
  text-align: center !important;
  font-weight: 600 !important;
  border-right: 2px solid rgba(235, 235, 235, 0.7) !important;
  font-size: 12px !important;
  /* vertical-align: middle !important; */
  color: white !important;
}

.table-header-sub {
  background: linear-gradient(135deg, #6ba3f5 0%, #5a96e8 100%);
  color: white;
  height: 38px;
}

.table-header-sub th {
  padding: 8px 4px !important;
  text-align: center !important;
  font-weight: 500 !important;
  border-right: 2px solid rgba(235, 235, 235, 0.7) !important;
  font-size: 11px !important;
  color: white !important;
}

.leave-datatable>>>tbody tr {
  border-bottom: 1px solid #e8eef5 !important;
  height: 50px !important;
}

.leave-datatable>>>tbody tr:hover {
  background-color: #f0f0f0 !important;
}

.leave-datatable>>>tbody tr:nth-child(even) {
  background-color: #f9fbfd !important;
}

.leave-datatable>>>tbody td {
  padding: 6px 4px !important;
  text-align: center !important;
  vertical-align: middle !important;
  border-right: 1px solid #e8eef5 !important;
}

.leave-type-badge {
  display: inline-block;
  background: linear-gradient(135deg, #e8f0fe 0%, #d2e3fd 100%);
  color: #0863b6;
  padding: 6px 12px;
  border-radius: 20px;
  font-weight: 500;
  font-size: 12px;
}

.time-input {
  width: 46px;
  padding: 8px 4px;
  border: 1px solid #d4e5fa;
  border-radius: 6px;
  text-align: center;
  font-size: 12px;
  font-weight: 500;
  background: white;
  transition: all 0.2s ease;
}

.time-input:focus {
  outline: none;
  border-color: #4a90e2;
  box-shadow: 0 0 4px rgba(74, 144, 226, 0.3);
  background: #f8fbfd;
}

.readonly-white input {
  background-color: white !important;
}

/* //==================== DIALOG create ==================== */

.dialog-card {
  max-height: 80vh;
  border-radius: 24px !important;
  overflow: hidden;
}

.dialog-header {
  background-color: #ebf2f9;
  position: relative;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 24px;
}

.dialog-title {
  font-size: 20px;
  font-weight: 600;
  color: #0863b6;
  position: absolute;
}

.label-col {
  font-weight: bold;
  display: flex;
  justify-content: space-between;
  padding-right: 8px;
}

.readonly-input {
  width: 100%;
  height: 40px;
  padding: 8px 12px;
  border: 1px solid #ccc;
  border-radius: 4px;
  background-color: #ffffff;
  pointer-events: none;
}

/* ========================================= */
/* 3. TAB 2 STYLES (ประวัติการแก้ไข) */
/* ========================================= */

/* ปรับหัวตาราง v-data-table: พื้นหลังสีฟ้าอ่อน, ตัวหนังสือสีน้ำเงินเข้ม, ตัวหนา */
::v-deep .custom-history-table>.v-data-table__wrapper>table>thead>tr>th {
  background-color: #e3f2fd !important;
  /* สีฟ้าอ่อนตามรูป */
  color: #1565c0 !important;
  /* สีน้ำเงินเข้ม */
  font-size: 14px !important;
  font-weight: 600 !important;
  border-bottom: none !important;
  /* ลบเส้นขีดล่างหัวตาราง */
  white-space: nowrap;
}

/* ปรับระยะห่างและ Font ใน Row ของตาราง */
::v-deep .custom-history-table>.v-data-table__wrapper>table>tbody>tr>td {
  padding-top: 16px !important;
  padding-bottom: 16px !important;
  font-size: 14px;
  color: #333;
  border-bottom: 1px solid #f0f0f0 !important;
  /* เส้นคั่นบางๆ */
}

/* ลบเงาตารางและใส่กรอบบางๆ แทน */
.custom-history-table {
  border: 1px solid #eee;
  border-radius: 8px;
}

/* ปรับแต่ง Filter Inputs */
.v-text-field--outlined>>>fieldset {
  border-color: #ddd;
}

/* ========================================= */
/* 4. DIALOG & RESPONSIVE */
/* ========================================= */
.dialog-card {
  border-radius: 12px;
}

.dialog-content {
  padding: 24px;
}

.dialog-actions {
  padding: 12px 24px;
}

@media (max-width: 768px) {
  .main-container {
    padding: 12px;
  }

  .top-section {
    padding: 16px;
  }

  .action-section {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }

  .time-input {
    width: 40px;
    font-size: 11px;
    padding: 6px 2px;
  }
}

/* --------------------- HISTORY DETAIL DIALOG ---------------------  */
.HRhistory-detail-card {
  border-radius: 24px !important;
  overflow: hidden;
}

.HRhistory-header {
  background-color: #cddff0;
  color: #0863b6;
  padding: 20px 24px;
}

.HRhistory-title {
  font-size: 20px;
  font-weight: 500;
}

.HRhistory-close-btn {
  color: #0863b6 !important;
}

.HRhistory-content {
  padding: 24px !important;
}

.HRhistory-section {
  margin-bottom: 24px;
}

.HRhistory-section-title {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 16px;
  color: #1a1a1a;
}

.HRhistory-info-row {
  display: flex;
  align-items: center;
}

.HRhistory-label {
  color: #666;
  min-width: 120px;
}

.HRhistory-info-row.long-label .HRhistory-label {
  min-width: 140px;
}

.HRhistory-separator {
  width: 16px;
  text-align: center;
  color: #666;
}

.HRhistory-value {
  color: #1a1a1a;
  font-weight: 500;
}

.HRhistory-box {
  background-color: #f8f9fa;
  border-radius: 8px;
  padding: 20px;
}

.HRhistory-box-item {
  margin-bottom: 12px;
}

.HRhistory-label-gray {
  color: #666;
  margin-right: 8px;
}

.HRhistory-value-bold {
  color: #1a1a1a;
  font-weight: 600;
}

.HRhistory-value-medium {
  color: #1a1a1a;
  font-weight: 500;
}

.HRhistory-stats {
  display: flex;
  margin-top: 16px;
}

.HRhistory-footer {
  text-align: center;
  margin-top: 24px;
}

.HRhistory-btn-close {
  min-width: 150px !important;
  text-transform: none !important;
  font-size: 18px !important;
  border-radius: 12px !important;
  font-weight: 500 !important;
  border-width: 2px !important;
}

/* .ml-10 {
  margin-left: 40px;
} */
</style>
