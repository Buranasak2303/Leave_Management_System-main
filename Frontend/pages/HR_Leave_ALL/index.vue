<template>
    <v-container>

        <!-- ================== TOP CARD SUMMARY ================== -->

        <v-row class="top-box ma-0">
            <v-col v-for="card in cardList" :key="card.id" class="card-summary"
                :class="{ active: activeBox === card.id }" @click="selectCard(card)"
                :style="activeBox === card.id ? activeStyle(card) : {}">
                <div class="card-content">
                    <div class="icon-box" :style="{ backgroundColor: card.color }">
                        <v-icon :color="card.fontcolor" size="50">{{ card.icon }}</v-icon>
                    </div>

                    <div class="text-content-hr">
                        <div class="card-label">{{ card.label }}</div>
                        <div class="card-value">{{ card.value }}</div>
                    </div>
                </div>
            </v-col>
        </v-row>

        <!-- ================== TOP SECTION ================== -->
        <v-container class="top-section" fluid>
            <!-- ================== FILTER ================== -->
            <v-row class="mb-4 align-center">
                <!-- Search -->
                <v-col cols="12" md="3" class="px-1">
                    <v-text-field v-model="search" placeholder="ค้นหารายชื่อ หรือ รหัสพนักงาน" dense outlined clearable
                        hide-details append-icon="mdi-magnify" />
                </v-col>

                <!-- ประเภทการลา -->
                <v-col cols="12" md="3" class="pa-2">
                    <v-row no-gutters class="align-center">
                        <v-col cols="auto">
                            <span class="filter-label mr-1">ประเภทการลา :</span>
                        </v-col>
                        <v-col>
                            <v-select dense outlined hide-details :items="leaveTypeItems" v-model="leaveType_" />
                        </v-col>
                    </v-row>
                </v-col>

                <!-- เดือน -->
                <v-col cols="12" md="3" class="pa-2">
                    <v-row no-gutters class="align-center">
                        <v-col cols="auto">
                            <span class="filter-label mr-1">เดือน :</span>
                        </v-col>
                        <v-col>
                            <v-select dense outlined hide-details :items="months" v-model="month_" />
                        </v-col>
                    </v-row>
                </v-col>

                <!-- ปี -->
                <v-col cols="12" md="3" class="pa-2">
                    <v-row no-gutters class="align-center">
                        <v-col cols="auto">
                            <span class="filter-label mr-1">ปี :</span>
                        </v-col>
                        <v-col>
                            <v-select dense outlined hide-details :items="years" v-model="year_" />
                        </v-col>
                    </v-row>
                </v-col>
            </v-row>

            <!-- ================== TABLE ================== -->
            <!-- data table -->
            <v-card>
                <v-card-text class="pa-0">
                    <v-row>
                        <v-col class="pt-0">
                            <v-data-table :search="search" item-key="employeeId" :headers="headerMain"
                                :items="filteredLeaveList" no-data-text="ไม่พบข้อมูลรายการวันลา"
                                no-results-text="ไม่พบข้อมูลรายการวันลา"
                                :items-per-page="Number(pagination.itemsPerPage)" class="elevation-0" show-expand
                                disable-sort :options.sync="pagination">
                                <template #[`item.index`]="{ index }">
                                    {{
                                        (pagination.page - 1) * pagination.itemsPerPage + index + 1
                                    }}
                                </template>

                                <template #[`item.employeeName`]="{ item }">
                                    <span>
                                        {{ item.employeeName }} </span><br />
                                    <!-- <span>
                                        {{ `(${item.employeeNickname})` }}
                                    </span> -->
                                </template>

                                <template #[`item.leaveCount`]="{ item }">
                                    <v-chip class="ma-2" text-color="#0863B6" outlined
                                        @click="progess_Leave_Dialog(item)">
                                        <v-icon left> mdi-file-document-outline </v-icon>
                                        {{ item.leaveList.length }} ใบลา
                                    </v-chip>
                                </template>

                                <template #expanded-item="{ headers, item }">
                                    <!-- sub data table -->
                                    <td :colspan="headers.length" class="pa-0">
                                        <v-data-table item-key="doc_no" :headers="header" :items="item.leaveList"
                                            no-data-text="ไม่พบข้อมูลรายการวันลา"
                                            no-results-text="ไม่พบข้อมูลรายการวันลา" disable-sort
                                            class="leave-duplicate" :hide-default-footer="true" disable-pagination>
                                            <!-- change header text color -->
                                            <template v-for="headerItem in header" #[`header.${headerItem.value}`]>
                                                {{ headerItem.text }}
                                            </template>

                                            <template #[`item.id`]="{ item }">
                                                {{
                                                    leaveDetailList
                                                        .filter(
                                                            ({ employeeId }) => employeeId === item.employeeId
                                                        )
                                                        .indexOf(item) + 1
                                                }}
                                            </template>

                                            <template #[`item.countLeave`]="{ item }">
                                                {{ $formatDate(item.start) }} -
                                                {{ $formatDate(item.end) }}
                                            </template>

                                            <template #[`item.leaveStatus`]="{ item }">
                                                <v-chip :style="{
                                                    backgroundColor: statusColor(item.leaveStatus).bg,
                                                    color: statusColor(item.leaveStatus).color,
                                                }" small>
                                                    {{ statusColor(item.leaveStatus).text }}
                                                </v-chip>
                                            </template>

                                            <template #[`item.employeeId`]="{ item }">
                                                <v-row class="d-flex justify-left">
                                                    <v-icon @click="openDetail(item)" left color="#0863B6">
                                                        mdi-eye
                                                    </v-icon>
                                                    รายละเอียด
                                                </v-row>
                                            </template>
                                        </v-data-table>
                                    </td>
                                </template>
                            </v-data-table>
                        </v-col>
                    </v-row>
                </v-card-text>
            </v-card>
        </v-container>

        <!-- ----------------------------------------------------------- dialog----------------------------------------------------------- -->
        <v-dialog v-model="progessLeave_Dialog" max-width="600px" persistent>
            <v-card style="border-radius: 24px">
                <v-card-title class="Progess-dialog_hr">
                    <span>ประเภทรายละเอียดใบลา</span>
                    <v-btn icon color="#0863B6" @click="progessLeave_Dialog = false"
                        style="position: absolute; right: 12px">
                        <v-icon>mdi-close</v-icon>
                    </v-btn>
                </v-card-title>

                <v-card-text class="pa-5 pb-0">
                    <p>ใบลาทั้งหมด {{ DataprogressLeave.length || 0 }} รายการ</p>
                </v-card-text>

                <!-- --------------------------------forloop progress --------------------------------------------- -->
                <div class="take_leave_hr">
                    <v-col v-for="(leave, index) in this.DataprogressLeave" :key="index" cols="auto"
                        class="card-take_leave_hr">
                        <div class="text-content_hr">
                            <span>{{ leave.leaveType }}</span>
                            <v-icon size="16" @click="openInfo(leave)">mdi-information</v-icon>
                        </div>

                        <div class="remaining-container_hr">
                            <span style="font-size: 12px; color: #555454">
                                (ใช้ไปแล้ว {{ leave.formatted_use_Time }})
                            </span>
                            <span style="font-size: 12px; color: #555454">
                                ทั้งหมด {{ leave.formatted_max_Time }}
                            </span>
                        </div>

                        <div class="progress-wrapper_hr">
                            <v-progress-linear :value="leave.progress" :color="getProgressColor(leave.progress)"
                                background-color="grey lighten-1" class="custom-progress_hr" />

                            <v-progress-linear v-if="leave.carry_over" :value="leave.carry_progress" color="#FF8C00"
                                background-color="transparent" class="overlay-progress_hr" />
                        </div>

                        <v-list class="list-item_hr">
                            <template v-if="leave.carry_over">
                                <v-icon color="#FF8C00" size="10" class="mr-1">mdi-circle</v-icon>
                                <span>
                                    โอนมา {{ leave.formatted_last_yearmax_Time }} (เหลือ
                                    {{ leave.formatted_last_yearremain_Time }})</span>
                                <br />
                            </template>

                            <v-icon :color="getProgressColor(leave.progress)" size="10" class="mr-1">mdi-circle</v-icon>
                            <span> สิทธิปัจจุบัน {{ leave.formatted_remian_Time }} </span>
                        </v-list>
                    </v-col>
                </div>

                <v-card-actions class="px-5 pb-5 d-flex justify-center">
                    <v-btn outlined color="#1976D2" @click="progessLeave_Dialog = false">
                        ปิด
                    </v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>
        <!-- --------------------------------info leave dialog--------------------------------------------- -->
        <v-dialog v-model="infoDialog" width="500">
            <v-card class="pa-0" style="border-radius: 12px">
                <!-- Header -->
                <div class="dialog-header-hr pa-4" style="background-color: #cddff0; border-bottom: 1px solid #cddff0">
                    <v-row class="ma-0 align-center">
                        <v-col class="pa-0">
                            <h3 class="text-primary text-center font-weight-medium"
                                style="font-size: 20px; color: #1b5dd6">
                                รายละเอียด &nbsp;{{ selectedLeave_detail?.leaveType || "" }}
                            </h3>
                        </v-col>
                        <v-col cols="auto" class="pa-0" style="position: absolute; right: 16px">
                            <v-btn icon size="small" variant="text" @click="infoDialog = false">
                                <v-icon color="grey-darken-1" size="20">mdi-close</v-icon>
                            </v-btn>
                        </v-col>
                    </v-row>
                </div>

                <!-- Content -->
                <v-card-text class="pa-5" style="background-color: #ffffff; max-height: 450px; overflow-y: auto">
                    <div class="content-box pa-2" style="background-color: #cddff0; border-radius: 8px">
                        <h4 class="mb-3" style="font-size: 14px; font-weight: 600; color: #333333">
                            วันลาและหลักเกณฑ์การลา
                        </h4>

                        <pre style="
                white-space: pre-wrap;
                font-family: 'Sarabun', sans-serif;
                font-size: 13px;
                line-height: 1.7;
                color: #424242;
                margin: 0;
                padding: 0;
                text-align: justify;
              ">
                    {{ selectedLeave_detail?.description || "" }}</pre>
                    </div>
                </v-card-text>
            </v-card>
            <!-- ปิด info leave dialog -->
        </v-dialog>

        <!-- ===================== DETAIL DIALOG ===================== -->
        <v-dialog v-model="detailDialog" width="700">
            <v-card class="dialog-card">
                <!-- HEADER -->
                <v-card-title class="dialog-header-hr">
                    <span>รายละเอียดการลา</span>
                    <v-btn icon class="close-btn" @click="detailDialog = false">
                        <v-icon>mdi-close</v-icon>
                    </v-btn>
                </v-card-title>

                <!-- BODY -->
                <v-card-text>
                    <!-- ===== ข้อมูลผู้ลา ===== -->
                    <div class="my-5">
                        <p class="sectitle">ข้อมูลผู้ลา</p>

                        <v-row dense>
                            <!-- LEFT -->
                            <v-col cols="12" md="6">
                                <div class="info-pair">
                                    <span class="labelweight">ชื่อ-นามสกุล</span>:<span class="value">{{
                                        this.detail.empName
                                    }}</span>
                                </div>
                                <div class="info-pair">
                                    <span class="labelweight">ตำแหน่ง</span>:<span class="value">{{
                                        this.detail.department
                                    }}</span>
                                </div>
                                <div class="info-pair">
                                    <span class="labelweight">บริษัท</span>:<span class="value">{{
                                        this.detail.company
                                    }}</span>
                                </div>
                                <div class="info-pair">
                                    <span class="labelweight">ชื่อหัวหน้า</span>:<span class="value">{{
                                        this.detail.employerName
                                    }}</span>
                                </div>
                            </v-col>

                            <!-- RIGHT -->
                            <v-col cols="12" md="6">
                                <div class="info-pair">
                                    <span class="labelweight">รหัสพนักงาน</span>:<span class="value">{{
                                        this.detail.empId
                                    }}</span>
                                </div>
                                <div class="info-pair">
                                    <span class="labelweight">สังกัด</span>:<span class="value">{{
                                        this.detail.orgChartName
                                    }}</span>
                                </div>
                                <div class="info-pair">
                                    <span class="labelweight">วันที่เริ่มงาน</span>:<span class="value">{{
                                        this.detail.startWork
                                    }}</span>
                                </div>
                                <div class="info-pair">
                                    <span class="labelweight">รหัสหัวหน้า</span>:<span class="value">{{
                                        this.detail.employer
                                    }}</span>
                                </div>
                            </v-col>
                        </v-row>
                    </div>
                    <!-- ===== รายละเอียดการลา ===== -->
                    <div class="mt-5">
                        <p class="sectitle">รายละเอียดการขอลา</p>

                        <div class="info-row-hr">
                            <span class="labelweight">สถานะ</span>:
                            <v-chip small :style="{
                                background: statusColor(detail.status).bg,
                                color: statusColor(detail.status).color,
                                borderRadius: '12px',
                            }">
                                {{ statusColor(detail.status).text }}
                            </v-chip>
                        </div>

                        <div class="info-row-hr">
                            <span class="labelweight">วันที่ทำรายการ</span>:<span class="value">{{ this.detail.create_at
                            }}</span>
                        </div>
                        <div class="info-row-hr">
                            <span class="labelweight">วันที่อนุมัติ</span>:<span class="value">{{ this.detail.action_at
                                || "-"
                            }}</span>
                        </div>
                        <div class="info-row-hr">
                            <span class="labelweight">ผู้อนุมัติ</span>:<span class="value">{{
                                this.detail.action_by_name || "-"
                            }}</span>
                        </div>

                        <v-row dense>
                            <v-col class="info-row-hr"><span class="labelweight">ประเภทการลา</span>:<span
                                    class="value">{{
                                        this.detail.leaveType }}</span></v-col>
                            <v-col class="info-row-hr"><span class="labelweight">ช่วงเวลาการลา</span>:<span
                                    class="value">{{
                                        this.detail.timeType }}</span></v-col>
                        </v-row>

                        <div class="info-row-hr">
                            <span class="labelweight">วันที่ลา</span>
                            :<span class="value">
                                ({{ this.detail.startleave }} - {{ this.detail.endleave }})
                            </span>
                        </div>
                        <div class="info-row-hr">
                            <span class="labelweight">หมายเหตุ</span>:<span class="value">{{
                                this.detail.reason_app || "-"
                            }}</span>
                        </div>

                        <div class="info-row-hr">
                            <span class="labelweight">เหตุผลการลา</span>:<span class="value">{{ this.detail.reason ||
                                "-"
                            }}</span>
                        </div>
                        <div class="info-row-hr">
                            <span class="labelweight">เอกสารแนบ</span>:<span class="value">
                                -
                            </span>
                        </div>

                        <div class="info-row-hr">
                            <span style="font-weight: 500">สิทธิ์การลาคงเหลือ</span>:<span class="value">{{
                                this.detail.remain_quota }}</span>
                        </div>
                        <div class="text-center">
                            (ทั้งหมด : {{ this.detail.total_quota }}, ใช้ไป :
                            {{ this.detail.used_quota }})
                        </div>
                    </div>
                </v-card-text>
            </v-card>
        </v-dialog>
    </v-container>
</template>
<script>
export default {
    // ================================================= data =================================================
    data() {
        return {
            // ------------------------------------------ header ----------------------------------
            activeBox: null,
            selectedStatus: 0,

            cards: [
                {
                    id: 0,
                    label: "ทั้งหมด",
                    icon: "mdi-file-document-outline",
                    color: "rgba(205,223,240)",
                    fontcolor: "#0863B6",
                    status: 0,
                },
                {
                    id: 1,
                    label: "รออนุมัติ",
                    icon: "mdi-file-document-refresh-outline",
                    color: "rgba(252,240,208)",
                    fontcolor: "#E9A016",
                    status: 1,
                },
                {
                    id: 2,
                    label: "  อนุมัติ  ",
                    icon: "mdi-text-box-check-outline",
                    color: "#F0F9EE",
                    fontcolor: "#42B971",
                    status: 2,
                },
                {
                    id: 3,
                    label: "ไม่อนุมัติ",
                    icon: "mdi-file-document-remove-outline",
                    color: "#FBE5E4",
                    fontcolor: "rgba(209,57,43,0.8)",
                    status: 3,
                },
                {
                    id: 4,
                    label: "  ยกเลิก  ",
                    icon: "mdi-camera-document-off",
                    color: "#F2F2F2",
                    fontcolor: "#636363",
                    status: 4,
                },
            ],
            //------------------------------------------ search ----------------------------------
            search: "",

            leaveType_: "ทั้งหมด",
            leaveTypeItems: [],

            months: [
                "ทั้งหมด",
                "มกราคม",
                "กุมภาพันธ์",
                "มีนาคม",
                "เมษายน",
                "พฤษภาคม",
                "มิถุนายน",
                "กรกฎาคม",
                "สิงหาคม",
                "กันยายน",
                "ตุลาคม",
                "พฤศจิกายน",
                "ธันวาคม",
            ],
            month_: "ทั้งหมด",

            // years: [new Date().getFullYear() + 543, "ทั้งหมด", "2566", "2567", "2568", "2569"],
            years: [],
            year_: new Date().getFullYear() + 543,

            // ------------------------------------------ table ----------------------------------

            pagination: {
                page: 1,
                itemsPerPage: 10,
            },

            headerMain: [
                {
                    text: "ลำดับ",
                    value: "index",
                    align: "center",
                    cellClass: "wordsmall",
                    width: "60px",
                    class: "sub-header",
                    filterable: false,
                },
                {
                    text: "รหัสพนักงาน",
                    value: "employeeId",
                    cellClass: "wordsmall",
                    width: "120px",
                    class: "sub-header",
                },
                {
                    text: "ชื่อ-นามสกุล",
                    value: "employeeName",
                    cellClass: "wordsmall",
                    width: "220px",
                    class: "sub-header",
                },
                {
                    text: "สังกัด",
                    value: "orgChartName",
                    cellClass: "wordsmall",
                    width: "180px",
                    class: "sub-header",
                    filterable: false,
                },
                {
                    text: "บริษัท",
                    value: "company",
                    cellClass: "wordsmall",
                    width: "120px",
                    class: "sub-header",
                    filterable: false,
                },
                {
                    text: "จำนวนใบลา",
                    align: "center",
                    sortable: false,
                    value: "leaveCount",
                    cellClass: "wordsmall",
                    width: "60px",
                    class: "sub-header",
                    filterable: false,
                },
                {
                    text: "",
                    value: "data-table-expand",
                    width: "40px",
                    class: "sub-header",
                },
            ],
            header: [
                {
                    text: "",
                    sortable: false,
                    cellClass: "wordsmall",
                    width: "30px",
                    class: "sub-header",
                },
                {
                    text: "ลำดับ",
                    value: "id",
                    align: "center",
                    cellClass: "wordsmall",
                    width: "60px",
                    class: "sub-header ",
                },
                {
                    text: "หมายเลขเอกสาร",
                    value: "doc_no",
                    cellClass: "wordsmall",
                    width: "160px",
                    class: "sub-header",
                },
                {
                    text: "ประเภทการลา",
                    value: "leaveType",
                    cellClass: "wordsmall",
                    width: "160px",
                    class: "sub-header",
                },
                {
                    text: "ช่วงเวลาการลา",
                    value: "timeType",
                    cellClass: "wordsmall",
                    width: "160px",
                    class: "sub-header",
                },
                {
                    text: "วันที่ลา",
                    value: "countLeave",
                    cellClass: "wordsmall",
                    width: "200px",
                    class: "sub-header",
                },
                {
                    text: "สถานะ",
                    value: "leaveStatus",
                    cellClass: "wordsmall",
                    width: "160px",
                    class: "sub-header",
                },
                {
                    text: "จัดการ",
                    value: "employeeId",
                    sortable: false,
                    cellClass: "wordsmall",
                    width: "120px",
                    class: "sub-header",
                },
            ],

            leaveList: [],
            leaveDetailList: [],

            // ------------------------------------------ dialog ----------------------------------
            progessLeave_Dialog: false,
            DataprogressLeave: [],
            leaveTypes2: [],

            infoDialog: false,
            selectedLeave_detail: {},

            // ------------------------------------------detail dialog ----------------------------------
            detailDialog: false,
            detail: {},
        };
    },
    // ================================================= methods =================================================
    methods: {
        //------------------------------------------ header ----------------------------------
        selectCard(card) {
            if (this.activeBox === card.id) {
                this.activeBox = null;
                this.selectedStatus = null;
            } else {
                this.activeBox = card.id;
                this.selectedStatus = card.status;
            }
        },

        activeStyle(card) {
            return {
                outline: `2px solid ${card.fontcolor}`,
                background: card.color,
            };
        },

        //----------------------------------get data----------------------------------------
        async get_HR_LeaveInfoTable() {
            try {
                //employees
                this.$Notiflix.loadingWithWord("กำลังโหลดข้อมูล...");
                const employeeRes = await this.$axios.$post(
                    "/leave-type/get_All_employee"
                );

                //leaves
                const leaveRes = await this.$axios.$post(
                    "/leave-type/get_HR_InfoFromView"
                );

                if (employeeRes.code === 1 && leaveRes.code === 1) {
                    const employees = employeeRes.result;
                    const leaves = leaveRes.result;

                    this.leaveTypeItems = [
                        "ทั้งหมด",
                        ...leaves.map((item) => item.name_th),
                    ];
                    this.years = [
                        "ทั้งหมด",
                        ...new Set( // ลบค่าปีที่ซ้ำ
                            leaves.flatMap((item) => {
                                const startYear = new Date(item.start).getFullYear() + 543;
                                const endYear = new Date(item.end).getFullYear() + 543;
                                return [startYear, endYear];
                            })
                        ),
                    ];

                    this.leaveList = employees.map((emp) => {
                        const empLeaves = leaves.filter((leave) => {
                            return String(leave.created_by).trim() === String(emp.id).trim();
                        });

                        return {
                            employeeId: emp.id,
                            employeeName: emp.employeeName,
                            department: emp.department,
                            company: emp.company,
                            orgChartName: emp.orgChartName,
                            employer: emp.employer,
                            employerName: emp.employerName,
                            leaveList: empLeaves.map((leave) => ({
                                id: leave.id,
                                doc_no: leave.doc_no,
                                employeeId: emp.id,
                                leaveType: leave.name_th,
                                description: leave.description,
                                hours_leave_used: leave.hours_leave_used,
                                timeType: this.caseTime(leave.title, leave.start, leave.end),
                                start: leave.start,
                                end: leave.end,
                                leaveStatus: leave.sts || 0,
                                countLeave: leave.hours_leave_used || 0,
                                total_quota: leave.total_quota,
                                remain_quota: leave.remain_quota,
                                used_quota: leave.used_quota,
                                hours_leave_used: leave.hours_leave_used,
                                lastRemain: leave.lastRemain,
                                lastMax: leave.lastMax,
                                progress: leave.progress,

                                carry_over: leave.carry_over,
                                carry_progress: leave.carry_progress,

                                startwork: emp.startwork,
                                create_at: leave.created_at,
                                action_at: leave?.ap_action_at ?? "-",
                                action_by: leave?.ap_action_by ?? "-",
                                action_by_name: leave?.approver_Name ?? "-",
                                reason_app: leave?.reason_app ?? "-",
                                reason: leave.reason,
                            })),
                        };
                    });

                    // leaveDetailList
                    this.leaveDetailList = [];
                    this.leaveList.forEach((main) => {
                        this.leaveDetailList.push(...main.leaveList);
                    });

                    this.$Notiflix.remove();
                }

                this.$Notiflix.remove();
            } catch (error) {
                this.$Notiflix.remove();
                // console.error("Error:", error);
                this.$swal({
                    icon: "error",
                    title: "เกิดข้อผิดพลาด",
                    text: error.message,
                    confirmButtonText: "ปิด",
                });
            }
        },

        caseTime(type, start, end) {

            switch (type) {
                case "ลาครึ่งวันเช้า":
                case "ลาครึ่งวันบ่าย":
                    return type;

                case "ลาทั้งวัน":
                    const totalHours = this.calculateWorkingDays(start, end);
                    const days = totalHours / 8;
                    return days + " วัน";

                case "ลาเป็นชั่วโมง":
                    const s = new Date(start);
                    const e = new Date(end);

                    const sStr = `${s.getHours().toString().padStart(2, "0")}:${s
                        .getMinutes()
                        .toString()
                        .padStart(2, "0")}`;
                    const eStr = `${e.getHours().toString().padStart(2, "0")}:${e
                        .getMinutes()
                        .toString()
                        .padStart(2, "0")}`;

                    const diffHours = this.calculateNetHours(sStr, eStr);

                    if (diffHours === 0.5) {
                        return "ครึ่งชั่วโมง";
                    }

                    if (diffHours % 1 == 0.5) {
                        return parseInt(diffHours) + " ชั่วโมงครึ่ง";
                    }
                    return diffHours + " ชั่วโมง";

                default:
                    return "-";
            }
        },

        // ฟังก์ชันคำนวณวันทำงาน (ไม่รวมเสาร์-อาทิตย์)
        calculateWorkingDays(start, end) {
            let count = 0;
            let curDate = new Date(start);
            const lastDate = new Date(end);

            while (curDate <= lastDate) {
                // const dayOfWeek = curDate.getDay();

                // if (dayOfWeek !== 0 && dayOfWeek !== 6) {
                count++;
                // }
                curDate.setDate(curDate.getDate() + 1);
            }
            return count * 8;
        },

        // ฟังก์ชันคำนวณชั่วโมงสุทธิ (หักพักเที่ยง 12:00-13:00)
        calculateNetHours(startTime, endTime) {
            const [sh, sm] = startTime.split(":").map(Number);
            const [eh, em] = endTime.split(":").map(Number);

            let startMin = sh * 60 + sm;
            let endMin = eh * 60 + em;

            const lunchStart = 12 * 60;
            const lunchEnd = 13 * 60;

            if (startMin >= lunchStart && startMin < lunchEnd) startMin = lunchEnd;

            if (endMin > lunchStart && endMin <= lunchEnd) endMin = lunchStart;

            let diff = endMin - startMin;

            if (startMin < lunchStart && endMin > lunchStart) {
                diff -= 60;
            }

            if (diff < 0) return 0;

            return diff / 60;
        },
        statusColor(statusCode) {
            switch (statusCode) {
                case 1: // รออนุมัติ
                    return {
                        text: "รออนุมัติ",
                        bg: "#FFE9B3",
                        color: "#A67C00",
                    };

                case 2: // อนุมัติแล้ว
                    return {
                        text: "อนุมัติแล้ว",
                        bg: "#D4F8D4",
                        color: "#1B8A1B",
                    };
                case 3: // ปฏิเสธคำขอยกเลิก
                    return {
                        text: "ไม่อนุมัติ",
                        bg: "#FFCCCC",
                        color: "#B30000",
                    };

                case 4: // ยกเลิก
                    return {
                        text: "ยกเลิก",
                        bg: "#EDEDED",
                        color: "#777",
                    };
            }

            return {
                text: "error",
                bg: "#EEE",
                color: "#333",
            };
        },

        // --------------------------------forloop progress ---------------------------------------------
        async progess_Leave_Dialog(item) {
            try {
                this.DataprogressLeave = item.leaveList.map(leave => ({ ...leave }));

                // ลบซ้ำตาม leaveType
                const seenTypes = new Set();
                this.DataprogressLeave = this.DataprogressLeave.filter((item) => {
                    if (seenTypes.has(item.leaveType)) return false;
                    seenTypes.add(item.leaveType);
                    return true;
                });

                // เรียงลำดับตาม id ASC
                this.DataprogressLeave = this.DataprogressLeave.sort(
                    (a, b) => a.id - b.id
                );

                this.formattime();
                this.progessLeave_Dialog = true;
            } catch (error) {
                this.$swal({
                    icon: "error",
                    title: "เกิดข้อผิดพลาด",
                    text: error.message,
                    confirmButtonText: "ปิด",
                });
            }
        },

        getProgressColor(value) {
            if (value < 30) return "#FF4D4F";
            if (value < 70) return "#FDBF44";
            return "#52C41A";
        },
        // ------------------------------------------detail dialog ----------------------------------

        formattime() {
            this.DataprogressLeave.forEach((item) => {
                if (!item.total_quota) return "-";
                item.formatted_max_Time = this.convertHours(item.total_quota); // --- total quota (รวม carry over)---
                item.formatted_use_Time = this.convertHours(item.used_quota); // --- usetime ---
                item.formatted_remian_Time = this.convertHours(item.remain_quota); // --- remian ---
                item.formatted_last_yearmax_Time = this.convertHours(item.lastMax); // --- lastyearmaxtime ---
                item.formatted_last_yearremain_Time = this.convertHours(
                    item.lastRemain
                ); // --- lastyearremaintime ---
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

        openInfo(leave) {
            if (!leave) return;
            this.selectedLeave_detail = leave;
            this.infoDialog = true;
        },

        openDetail(item) {
            this.DataprogressLeave = item;

            const emp = this.leaveList.find(
                (e) => String(e.employeeId).trim() === String(item.employeeId).trim()
            );

            this.detail = {
                //---------- top dialog ------------//
                empName: emp.employeeName,
                empId: emp.employeeId,
                department: emp.department,
                orgChartName: emp.orgChartName,
                company: emp.company,
                startWork: this.$formatDate(item.startwork),
                employer: emp.employer,
                employerName: emp.employerName,

                //---------- bottom dialog ------------//
                status: item.leaveStatus,
                create_at: this.$formatDate(item.create_at),
                leaveType: item.leaveType,
                timeType: item.timeType,
                startleave: this.$formatDate(item.start),
                endleave: this.$formatDate(item.end),
                remain_quota: this.convertHours(item.remain_quota),
                action_at: this.$formatDate(item.action_at) ?? "-",
                action_by_name: item.action_by_name,
                reason_app: item.reason_app,
                reason: item.reason,
                total_quota: this.convertHours(item.total_quota),
                used_quota: this.convertHours(item.used_quota),
            };
            this.detailDialog = true;
        },
    },

    // ================================================= computed =================================================
    computed: {
        cardList() {
            // รวม leaveList ทั้งหมดของทุก emp
            const allLeave = this.leaveList.flatMap((emp) => emp.leaveList);

            return this.cards.map((card) => {
                let count;

                if (card.status === 0 || card.status === null) {
                    // ทั้งหมด
                    count = allLeave.length;
                } else {
                    // ตามสถานะ
                    count = allLeave.filter(
                        (l) => Number(l.leaveStatus) === card.status
                    ).length;
                }

                return {
                    ...card,
                    value: count,
                };
            });
        },

        filteredLeaveList() {
            return this.leaveList
                .map(emp => ({
                    ...emp,
                    leaveList: emp.leaveList.filter(leave => {
                        // รวมเงื่อนไขทั้งหมดในครั้งเดียว
                        if (this.leaveType_ && this.leaveType_ !== "ทั้งหมด" &&
                            leave.leaveType !== this.leaveType_) return false;

                        if (this.year_ && this.year_ !== "ทั้งหมด") {
                            const selectedYearAD = parseInt(this.year_) - 543;
                            const startYear = new Date(leave.start).getFullYear();
                            const endYear = new Date(leave.end).getFullYear();
                            if (startYear !== selectedYearAD && endYear !== selectedYearAD) return false;
                        }

                        if (this.month_ && this.month_ !== "ทั้งหมด") {
                            const monthIndex = this.months.indexOf(this.month_);
                            const startMonth = new Date(leave.start).getMonth() + 1;
                            const endMonth = new Date(leave.end).getMonth() + 1;
                            if (startMonth !== monthIndex && endMonth !== monthIndex) return false;
                        }

                        if (this.selectedStatus !== null && this.selectedStatus !== 0 &&
                            leave.leaveStatus !== this.selectedStatus) return false;

                        return true;
                    })
                }))
            // .filter(emp => emp.leaveList.length > 0);
        },
    },
    mounted() {
        this.get_HR_LeaveInfoTable();
    },
};
</script>
<style>
/* ==================== Card Summary ==================== */
/* --------------- Card --------------- */
.top-box {
    display: flex;
    gap: 18px;
    flex-wrap: wrap;
    justify-content: space-between;
}

.card-summary {
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 12px 8px;
    background: #fff;
    border-radius: 24px;
    box-shadow: 0px 2px 8px rgba(0, 0, 0, 0.08);
    width: auto;
    max-width: 260px;
    flex: 1;
    cursor: pointer;
    transition: all 0.2s ease;
    min-width: 215px;
}

.card-summary.active {
    transform: scale(1.02);
    transition: 0.1s ease;
    border-color: 2px black;
}

.card-content {
    display: flex;
    flex-direction: auto;
    width: 100%;
    height: 100%;
    text-align: center;
    padding: 16px;
    gap: 12px;
}

.icon-box {
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 24px;
    padding: 18px;
    flex-shrink: 0;
}

.text-content-hr {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    flex: 1;
}

.card-label {
    user-select: none;
    font-size: 20px;
    font-weight: 600;
    color: #666;
    white-space: nowrap;
    margin-bottom: 4px;
}

.card-value {
    user-select: none;
    font-size: 35px;
    font-weight: 700;
    color: #333;
    line-height: 1;
}

/* ==================== TOP SECTION ==================== */
.top-section {
    background: white;
    padding: 25px;
    border-radius: 20px;
    margin-top: 10px;
}

/* ==================== Filter Label ==================== */
.filter-label {
    white-space: nowrap;
    font-size: 14px;
    color: #333;
}

.leave-duplicate {
    background-color: #0062ff;
}

/* sub header */
.sub-header {
    background: #d4e5fa !important;
    color: #4b85f1 !important;
}

/* ============================== Dialog ============================== */
.Progess-dialog {
    background-color: #cddff0;
    display: flex;
    justify-content: center;
    align-items: center;
    font-weight: 600;
    font-size: 20px;
    color: #0863b6;
    position: relative;
    padding: 12px 20px;
    /* Reduced padding slightly for consistency */
}

.dialog-close-btn {
    position: absolute;
    right: 12px;
}

/*  -------------------------------- Progress ------------------------------- */
.take_leave_hr {
    display: flex;
    flex-direction: column;
    padding: 16px;
}

.card-take_leave_hr {
    border-radius: 8px;
    padding: 16px;
    width: 100%;
}

.text-content_hr {
    display: flex;
    align-items: center;
    gap: 8px;
    font-weight: 500;
    margin-bottom: 8px;
}

.remaining-container_hr {
    display: flex;
    justify-content: space-between;
    /* ซ้าย–ขวา */
    width: 100%;
    /* ให้เต็มความกว้างของ col */
}

.custom-progress_hr {
    height: 12px !important;
    border-radius: 12px !important;
    margin: 4px 0 !important;
}

.list-item_hr {
    height: auto;
    padding: 1px 0 1px 0;
    display: block;
    align-items: center;
    font-family: "Sarabun", sans-serif;
    font-weight: 400;
    font-size: 12px;
    line-height: 16px;
    letter-spacing: 0;
}

.progress-wrapper_hr {
    position: relative;
}

.overlay-progress_hr {
    height: 12px !important;
    border-radius: 8px !important;
    position: absolute;
    top: 0;
    left: 0;
}

/* --------------- Detail Dialog --------------- */
.dialog-card {
    max-height: 80vh;
    border-radius: 24px !important;
    overflow: hidden;
}

/* Header */
.dialog-header-hr {
    background: #cddff0;
    color: #0863b6;
    display: flex;
    justify-content: center;
    align-items: center;
    position: relative;
    font-size: 20px;
    font-weight: 600;
}

.close-btn {
    position: absolute;
    right: 12px;
    color: #0863b6 !important;
}

.sectitle {
    color: #1976d2 !important;
    font-weight: 600 !important;
    font-size: 16px !important;
    margin-bottom: 16px !important;
}

/* Info rows */
.info-pair,
.info-row-hr {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 10px;
    flex-wrap: wrap;
}

.labelweight {
    width: 90px;
    font-weight: 500 !important;
}

.value {
    width: 200px;
    font-weight: 500 !important;
    color: #000;
}

/* Double row */
.info-row-hr.double {
    gap: 32px;
    justify-content: flex-start;
}

.inline-block {
    display: flex;
    align-items: center;
    min-width: 320px;
}

/* Footer text */
.quota-info {
    margin-top: 12px;
    text-align: center;
    color: #9e9e9e;
    font-size: 12px;
}
</style>
