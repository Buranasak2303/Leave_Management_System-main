<template>
  <validation-observer ref="observer" v-slot="{ handleSubmit, invalid }">
    <v-container class="gap-container">
      <!-- -----------------------------------header page ------------------------------------------->
      <v-card class="card-leave pa-5" flat>
        <template>
          <!-- ----------------------------------dialog ประเภทการลา ------------------------------------------- -->
          <v-row>
            <v-col cols="auto">
              <p class="text-head">ประเภทการลา</p>
            </v-col>
            <v-spacer></v-spacer>
            <v-col cols="auto">
              <v-icon size="35" @click="dialogheader = true">mdi-dots-horizontal</v-icon>
            </v-col>
            <v-dialog v-model="dialogheader" width="70%" height="auto">
              <!-- ----------------------------------dialog content------------------------------------------- -->
              <v-card class="dialog_option">
                <v-card-title class="px-2 py-3 align-center" style="background-color: #ebf2f9">
                  <v-col cols="4" class="cart_title"></v-col>
                  <v-col cols="4" class="cart_title">
                    <span class="custom-title">ประเภทการลาเพื่มเติม</span>
                  </v-col>

                  <v-col cols="4" class="text-right pa-0 cart_title">
                    <v-btn icon color="#0863B6" @click="dialogheader = false">
                      <v-icon>mdi-close</v-icon>
                    </v-btn>
                  </v-col>
                </v-card-title>

                <v-card class="card_dialog_content">
                  <v-row class="take_leave">
                    <v-col v-for="(leave, index) in filtered.slice(3)" :key="index + 3" cols="auto"
                      class="card-take_leave">
                      <div class="text-content">
                        {{ leave.name_th }}
                        <v-icon size="16" @click="openInfo(leave)">mdi-information</v-icon>
                      </div>
                      <div class="remaining-container">
                        <span class="remaining-days">
                          (ใช้ไปแล้ว {{ leave.formatted_use_Time }})
                        </span>
                        <span class="remaining-days">
                          ทั้งหมด {{ leave.formatted_max_Time }}
                        </span>
                      </div>
                      <div class="progress-wrapper">
                        <v-progress-linear :value="leave.progress" :color="getProgressColor(leave.progress)"
                          background-color="grey lighten-1" class="custom-progress" />

                        <v-progress-linear v-if="leave.carry_over" :value="leave.carry_progress" color="#FF8C00"
                          background-color="transparent" class="overlay-progress" />
                      </div>

                      <!-- <v-list dense> -->
                      <v-list class="list-item">
                        <template v-if="leave.carry_over">
                          <v-icon color="#FF8C00" size="10" class="mr-1">mdi-circle</v-icon>
                          <span>
                            โอนมา {{ leave.formatted_last_yearmax_Time }} (เหลือ
                            {{ leave.formatted_last_yearremain_Time }})
                          </span>
                          <br />
                        </template>

                        <v-icon :color="getProgressColor(leave.progress)" size="10" class="mr-1">mdi-circle</v-icon>
                        <span>
                          สิทธิปัจจุบัน {{ leave.formatted_remain_Time }}
                        </span>
                      </v-list>
                    </v-col>
                  </v-row>
                </v-card>
              </v-card>
            </v-dialog>
          </v-row>
          <!-- --------------------------------forloop progress Homepage--------------------------------------------- -->
          <v-row class="take_leave" justify="space-around">
            <v-col v-for="(leave, index) in filtered.slice(0, 3)" :key="index" cols="auto" class="card-take_leave">
              <div class="text-content">
                <v-icon v-if="index < 3" size="20">{{
                  leaveTypes_icon3[index]
                }}</v-icon>
                <span>{{ leave.name_th }}</span>
                <v-icon size="16" @click="openInfo(leave)">mdi-information</v-icon>
              </div>

              <div class="remaining-container">
                <span class="remaining-days">
                  (ใช้ไปแล้ว {{ leave.formatted_use_Time }})
                </span>
                <span class="remaining-days">
                  ทั้งหมด {{ leave.formatted_max_Time }}
                </span>
              </div>

              <div class="progress-wrapper">
                <v-progress-linear :value="leave.progress" :color="getProgressColor(leave.progress)"
                  background-color="grey lighten-1" class="custom-progress" />

                <v-progress-linear v-if="leave.carry_over" :value="leave.carry_progress" color="#FF8C00"
                  background-color="transparent" class="overlay-progress" />
              </div>

              <v-list class="list-item">
                <template v-if="leave.carry_over">
                  <v-icon color="#FF8C00" size="10" class="mr-1">mdi-circle</v-icon>
                  <span>
                    โอนมา {{ leave.formatted_last_yearmax_Time }} (เหลือ
                    {{ leave.formatted_last_yearremain_Time }})</span>
                  <br />
                </template>

                <v-icon :color="getProgressColor(leave.progress)" size="10" class="mr-1">mdi-circle</v-icon>
                <span> สิทธิปัจจุบัน {{ leave.formatted_remain_Time }} </span>
              </v-list>
            </v-col>
          </v-row>
        </template>
      </v-card>

      <!-- --------------------------------info dialog--------------------------------------------- -->
      <v-dialog v-model="infoDialog" width="500">
        <v-card class="pa-0" style="border-radius: 12px">
          <!-- Header -->
          <div class="dialog-header pa-4" style="background-color: #cddff0; border-bottom: 1px solid #cddff0">
            <v-row class="ma-0 align-center">
              <v-col class="pa-0">
                <h3 class="text-primary text-center font-weight-medium" style="font-size: 20px; color: #1b5dd6">
                  รายละเอียด &nbsp;{{ selectedLeave_detail?.name_th || "" }}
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
          <v-card-text class="pa-5" style="
              background-color: #ffffff;
              max-height: 450px;
              overflow-y: auto;
            ">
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
          {{ selectedLeave_detail?.description || "" }}
        </pre>
            </div>
          </v-card-text>
        </v-card>
      </v-dialog>

      <!-- -------------------------------datatable---------------------------------------------- -->
      <v-card class="card-leave pa-6" flat>
        <template>
          <v-row class="ml-3 mb-4 align-center">
            <v-col cols="auto" class="d-flex align-center">
              <span>ค้นหาพนักงาน</span>
            </v-col>

            <v-col cols="12" md="3" class="d-flex align-center">
              <span class="mr-2">:</span>
              <v-text-field v-model="searchEmployeeId" placeholder="รหัสพนักงาน" outlined dense hide-details
                class="flex-grow-1" @keyup.enter="searchEmployee" />
            </v-col>

            <v-row class="ml-1 align-center">
              <v-col cols="auto" class="mr-2">
                <p class="normal-text mb-n1">ปี:</p>
              </v-col>
              <v-col cols="12" md="4">
                <v-select v-model="searchByYear" :items="years" outlined dense hide-details
                  class="year-select"></v-select>
              </v-col>

              <v-col cols="auto">
                <v-btn color="primary" class="white--text" @click="searchEmployee()">
                  ค้นหา
                </v-btn>
              </v-col>
            </v-row>

            <v-spacer></v-spacer>
            <v-col cols="auto" class="mr-4">
              <v-btn dark color="primary" class="btn-TakeLeave" @click="openCreateLeaveDialog"
                :disabled="!isTargetLoaded">
                <v-icon small class="mr-2">mdi-plus-circle-outline</v-icon>สร้างใบลาให้ผู้อื่น
              </v-btn>
            </v-col>
          </v-row>

          <v-row v-if="targetEmployee" class="box_infomation">
            <v-col cols="12">
              <span class="mr-2 font-weight-bold">ข้อมูลพนักงาน</span>
            </v-col>

            <v-col cols="12" md="3" class="d-flex align-center">
              <span class="mr-2 font-weight-bold">รหัสพนักงาน</span>
              <span class="mr-2">:</span>
              <span class="mr-2">{{ targetEmployee.id }}</span>
            </v-col>
            <v-col cols="12" md="3" class="d-flex align-center">
              <span class="mr-2 font-weight-bold">ชื่อ-นามสกุล</span>
              <span class="mr-2">:</span>
              <span class="mr-2">{{ targetEmployee.employeeName }}</span>
            </v-col>
            <v-col cols="12" md="3" class="d-flex align-center">
              <span class="mr-2 font-weight-bold">ตำแหน่ง</span>
              <span class="mr-2">:</span>
              <span class="mr-2">{{ targetEmployee.orgChartName }}</span>
            </v-col>
            <v-col cols="12" md="3" class="d-flex align-center">
              <span class="mr-2 font-weight-bold">ประเภทพนักงาน</span>
              <span class="mr-2">:</span>
              <span class="mr-2">-</span>
            </v-col>
          </v-row>

          <v-dialog v-model="createLeaveDialog" max-width="800px" persistent>
            <v-card class="dialog_option" style="overflow: hidden">
              <v-card-title class="px-5 py-3 dialog-header" style="
                  background-color: #ebf2f9;
                  display: flex;
                  justify-content: space-between;
                  align-items: center;
                ">
                <span class="custom-title">กรอกใบลา (สำหรับ: {{ employeeInfo?.empName || "-" }})</span>
                <v-btn icon color="#0863B6" @click="createLeaveDialog = false">
                  <v-icon>mdi-close</v-icon>
                </v-btn>
              </v-card-title>
              <v-form @submit.prevent="handleSubmit(createLeave)">
                <v-card-text class="pa-5" style="overflow-y: auto; scrollbar-width: none">
                  <p class="text-head-blue mb-3">ข้อมูลพนักงาน (ผู้ลา)</p>
                  <v-row dense class="info-row" v-for="(row, rowIndex) in infoRows" :key="rowIndex">
                    <v-col cols="12" md="6" v-for="(item, colIndex) in row" :key="colIndex">
                      <v-row>
                        <v-col cols="12" md="3" class="pa-2">
                          <p class="text-info-label mb-0">{{ item.label }}</p>
                        </v-col>
                        <v-col cols="12" md="9" class="pa-2">
                          <p class="text-info-value mb-0">
                            <span class="mr-2">:</span>{{ employeeInfo[item.key] ?? "-" }}
                          </p>
                        </v-col>
                      </v-row>
                    </v-col>
                  </v-row>

                  <v-divider class="my-5"></v-divider>
                  <p class="text-head-blue mb-3">รายละเอียดการขอลา</p>

                  <v-row dense class="info-row">

                    <v-col cols="12">
                      <v-row>
                        <v-col cols="12" md="2">
                          <p class="input-label mb-0">วันที่ทำรายการ</p>
                        </v-col>
                        <v-col cols="12" sm="10">
                          <p class="text-info-value mb-0">
                            <span class="mr-3">:</span>{{ todayDateDisplay }}
                          </p>
                        </v-col>
                      </v-row>
                    </v-col>

                    <v-col cols="12">
                      <v-row>
                        <v-col cols="12" md="2">
                          <p class="text-info-label mb-0">สิทธิ์การลา</p>
                        </v-col>
                        <v-col cols="12" md="10">
                          <div class="d-flex align-center">
                            <p class="text-info-value mb-0 mr-2">
                              <span class="mr-3">:</span>{{ max_remain.remain }}
                            </p>
                            <p v-if="newLeave.type" class="text-caption grey--text mb-0">
                              (โอนมา : {{ max_remain.Lastmax }}, ปัจจุบัน :
                              {{ max_remain.remain }},ใช้ไปแล้ว :
                              {{ max_remain.remain_use }})
                            </p>
                          </div>
                        </v-col>
                      </v-row>
                    </v-col>

                    <v-col cols="12">
                      <v-row class="align-center">
                        <v-col cols="12" md="2">
                          <p class="input-label mb-0">ประเภทการลา</p>
                        </v-col>
                        <v-col cols="12" md="10">

                          <v-row class="d-flex align-center text-info-value mb-0 ml-0 mr-2 mt-1">
                            <span class="mr-2 ml-2">:</span>
                            <v-col class="pa-0">
                              <validation-provider v-slot="{ errors }" rules="required">
                                <v-select outlined dense hide-details :items="leaveTypeOptions" v-model="newLeave.type"
                                  placeholder="กรุณาเลือกประเภทการลา" @change="checkTypeId" :error-messages="errors" />
                              </validation-provider>
                            </v-col>
                          </v-row>

                        </v-col>
                      </v-row>
                    </v-col>

                    <v-col cols="12">
                      <v-row class="align-center">
                        <v-col cols="12" md="2">
                          <p class="input-label mb-0">ช่วงเวลาการลา</p>
                        </v-col>
                        <v-col cols="12" md="10">
                          <v-row class="d-flex align-center text-info-value mb-0 ml-0 mr-2 mt-1">
                            <span class="mr-2 ml-2">:</span>
                            <v-col class="pa-0">
                              <validation-provider v-slot="{ errors }" rules="required">
                                <v-select outlined dense hide-details :items="leaveDurationOptions"
                                  v-model="newLeave.count_leave" placeholder="กรุณาเลือกช่วงเวลาที่ลา"
                                  :error-messages="errors"></v-select>
                              </validation-provider>
                            </v-col>
                          </v-row>
                        </v-col>
                      </v-row>
                    </v-col>

                    <v-col cols="12"
                      v-if="['ลาทั้งวัน', 'ลาครึ่งวันเช้า', 'ลาครึ่งวันบ่าย', 'ลาเป็นชั่วโมง',].includes(newLeave.count_leave)"
                      class="py-2">
                      <v-row class="align-center" no-gutters v-if="newLeave.count_leave === 'ลาทั้งวัน'">
                        <v-col cols="12" md="2" class="py-0">
                          <p class="input-label mb-0">วันที่เริ่มต้น-สิ้นสุด</p>
                        </v-col>
                        <v-col cols="12" md="10">
                          <v-row class="d-flex align-center text-info-value mb-0 ml-0 mr-2 mt-1">
                            <span class="mr-2 ml-3">:</span>
                            <v-col class="pa-0">
                              <v-menu ref="startDateMenu" v-model="startDateMenu" :close-on-content-click="false"
                                transition="scale-transition" offset-y min-width="290px">
                                <template v-slot:activator="{ on, attrs }">
                                  <validation-provider v-slot="{ errors }" rules="required">
                                    <v-text-field :value="formattedStartDate" label="วันที่เริ่มต้น" readonly
                                      v-bind="attrs" v-on="on" outlined dense :error-messages="errors" hide-details
                                      append-icon="mdi-calendar" />
                                  </validation-provider>
                                </template>
                                <v-date-picker v-model="startDate" @change="startDateMenu = false"
                                  :min="todayDate"></v-date-picker>
                              </v-menu>
                            </v-col>
                            <v-col cols="12" md="1"
                              class="d-flex justify-center text-h6 font-weight-bold py-0">-</v-col>
                            <v-col class="pa-0">
                              <v-menu ref="endDateMenu" v-model="endDateMenu" :close-on-content-click="false"
                                transition="scale-transition" offset-y min-width="290px">
                                <template v-slot:activator="{ on, attrs }">
                                  <validation-provider v-slot="{ errors }" rules="required">
                                    <v-text-field :value="formattedEndDate" label="วันที่สิ้นสุด" readonly
                                      v-bind="attrs" v-on="on" outlined dense :error-messages="errors" hide-details
                                      append-icon="mdi-calendar" />
                                  </validation-provider>
                                </template>
                                <v-date-picker v-model="endDate" @change="endDateMenu = false"
                                  :min="startDate"></v-date-picker>
                              </v-menu>
                            </v-col>
                          </v-row>
                        </v-col>
                      </v-row>

                      <v-row class="align-center" no-gutters v-else>
                        <v-col cols="12" md="2" class="py-0">
                          <p class="input-label mb-0">วันที่</p>
                        </v-col>
                        <v-col cols="12" md="10">
                          <v-row class="d-flex align-center text-info-value mb-0 ml-0 mr-2 mt-1">
                            <span class="mr-2 ml-3">:</span>
                            <v-col class="pa-0">
                              <v-menu ref="startDateMenu" v-model="startDateMenu" :close-on-content-click="false"
                                transition="scale-transition" offset-y min-width="290px">
                                <template v-slot:activator="{ on, attrs }">
                                  <validation-provider v-slot="{ errors }" rules="required">
                                    <v-text-field :value="formattedStartDate" label="วันที่" readonly v-bind="attrs"
                                      v-on="on" outlined dense :error-messages="errors" hide-details
                                      append-icon="mdi-calendar" />
                                  </validation-provider>
                                </template>
                                <v-date-picker v-model="startDate" @change="startDateMenu = false"
                                  :min="todayDate"></v-date-picker>
                              </v-menu>
                            </v-col>
                          </v-row>
                        </v-col>
                      </v-row>
                    </v-col>

                    <v-col cols="12" v-if="newLeave.count_leave === 'ลาเป็นชั่วโมง'" class="py-2">
                      <v-row class="align-center" no-gutters>
                        <v-col cols="12" md="2" class="py-0">
                          <p class="input-label mb-0">เวลาเริ่มต้น-สิ้นสุด</p>
                        </v-col>
                        <v-col cols="12" md="10">
                          <v-row class="d-flex align-center text-info-value mb-0 ml-0 mr-2 mt-1">
                            <span class="mr-2 ml-3">:</span>
                            <v-col class="pa-0">
                              <validation-provider v-slot="{ errors }" name="min" rules="required|maxTime:@max">
                                <v-select label="เวลาเริ่มต้น" outlined dense hide-details :items="SelectTime"
                                  v-model="time.leaveTimeStart" :error-messages="errors"
                                  append-icon="mdi-clock-outline" />
                              </validation-provider>
                            </v-col>
                            <v-col cols="12" md="1"
                              class="d-flex justify-center text-h6 font-weight-bold py-0">-</v-col>
                            <v-col class="pa-0">
                              <validation-provider v-slot="{ errors }" name="max" rules="required|minTime:@min">
                                <v-select label="เวลาสิ้นสุด" outlined dense hide-details :items="SelectTime"
                                  v-model="time.leaveTimeEnd" :error-messages="errors"
                                  append-icon="mdi-clock-outline" />
                              </validation-provider>
                            </v-col>
                          </v-row>
                        </v-col>
                      </v-row>
                    </v-col>

                    <v-col cols="12">
                      <v-row>
                        <v-col cols="12" md="2">
                          <p class="input-label mb-1">เหตุผลการลา</p>
                        </v-col>
                        <v-col cols="12" md="10">
                          <v-row class="d-flex text-info-value mb-0 ml-0 mr-2 mt-1">
                            <span class="mr-2 ml-2">:</span>
                            <v-col class="pa-0">
                              <validation-provider v-slot="{ errors }" rules="required">
                                <v-textarea v-model="newLeave.reason" :error-messages="errors" outlined dense
                                  class="small-textarea" placeholder="กรอกเหตุผลการลา" rows="3"></v-textarea>
                              </validation-provider>
                            </v-col>
                          </v-row>
                        </v-col>
                      </v-row>
                    </v-col>
                  </v-row>

                  <v-divider class="mb-5 mt-0"></v-divider>
                  <p class="text-head-blue mb-0">เอกสารแนบ</p>

                  <div class="upload-container">
                    <v-card flat outlined class="upload-card" @click="$refs.fileInput.click()"
                      @drop.prevent="handleDrop" @dragover.prevent @dragenter="isDragging = true"
                      @dragleave="isDragging = false" :class="{ dragging: isDragging }">
                      <v-icon size="50" color="#0863B6">mdi-cloud-upload-outline</v-icon>
                      <p style="color: #0863b6; font-size: 14px">
                        ลากไฟล์หรือคลิกเพื่อเลือกไฟล์
                      </p>
                      <input type="file" multiple ref="fileInput" style="display: none" @change="handleFileSelect"
                        accept=".pdf,.jpg,.jpeg,.png" />
                    </v-card>
                    <div v-if="attachments.length" class="mt-3 file-list">
                      <div v-for="(file, index) in attachments" :key="index"
                        class="d-flex align-center justify-space-between pa-2 mb-2" style="
                          background-color: white;
                          border-radius: 4px;
                          border: 1px solid #ccc;
                        ">
                        <div class="d-flex align-center">
                          <v-icon small class="mr-2">mdi-paperclip</v-icon>
                          <span style="font-size: 14px">{{ file.name }}</span>
                        </div>
                        <v-btn icon x-small @click.stop="removeFile(index)">
                          <v-icon small color="grey">mdi-close-circle</v-icon>
                        </v-btn>
                      </div>
                    </div>
                  </div>

                  <v-card-actions class="pa-4 justify-center">
                    <v-btn outlined color="primary" class="btn-primary"
                      @click="createLeaveDialog = false">ยกเลิก</v-btn>
                    <v-btn :dark="!invalid" color="primary" class="btn-primary ml-3" type="submit"
                      :disabled="invalid">บันทึก</v-btn>
                  </v-card-actions>
                </v-card-text>
              </v-form>
            </v-card>
          </v-dialog>

          <v-col cols="12">
            <div class="text-head">รายการวันลา</div>
          </v-col>
          <v-col>
            <v-card>
              <v-data-table :headers="headers" :items="filtered">
                <template #item.index="{ index }">
                  {{ index + 1 }}
                </template>
                <template #no-data>
                  <div class="text-center pa-4 grey--text">
                    กำลังโหลดข้อมูล...
                  </div>
                </template>
              </v-data-table>
            </v-card>
          </v-col>
        </template>
      </v-card>

    </v-container>
  </validation-observer>
</template>

<script>
export default {
  name: "companyPage",
  // ----------------------------------------------------------------------------data------------------------------------------------------------
  data() {
    return {
      userdata: {},
      targetEmployee: null,
      isTargetLoaded: false,
      searchEmployeeId: "",
      allLeaveData: [],
      employeeInfo: {},

      //---------header-----------------
      dialogheader: false,
      leaveTypes_icon3: [
        "mdi-calendar",
        "mdi-calendar-blank",
        "mdi-calendar-check",
      ],
      leavedata: [],
      infoDialog: false,
      selectedLeave_detail: {
        leave_id: "",
        name_th: "",
        description: "",
      },
      //---------table-----------------
      searchByYear: new Date().getFullYear() + 543,
      years: [],
      headers: [
        {
          text: "ลำดับ",
          value: "index",
          align: "center",
          sortable: false,
          filterable: false,
          width: "100px",
        },
        {
          text: "ประเภทการลา",
          value: "name_th",
          align: "center",
          sortable: false,
          filterable: false,
          width: "100px",
        },
        {
          text: "สิทธิ์ทั้งหมด",
          value: "formatted_max_Time",
          align: "center",
          sortable: false,
          filterable: false,
          width: "120px",
        },
        {
          text: "ใช้ไป",
          value: "formatted_use_Time",
          align: "center",
          sortable: false,
          filterable: false,
          width: "100px",
        },
        {
          text: "คงเหลือ",
          value: "formatted_remain_Time",
          sortable: false,
          width: "100px",
          align: "center",
        },
      ],
      //---------------สร้างใบลา----------------
      createLeaveDialog: false,
      newLeave: {
        start: 0,
        end: 0,
        reason: "",
        type: "",
        count_leave: "",
        created_by: "",
      },

      startDate: null,
      endDate: null,
      startTime: null,
      endTime: null,

      time: {
        leaveTimeStart: "",
        leaveTimeEnd: "",
      },

      max_remain: {
        Lastmax: "",
        remain: "",
        remain_use: "",
      },

      update: {
        lastRemain: 0,
        remain: 0,
        leave_type_id: 0,
        emp_id: "",
        diffhours: 0,
        leave_years: 0,
      },

      endDateMenu: false,
      endTimeMenu: false,
      startDateMenu: false,
      startTimeMenu: false,

      SelectTime: [
        "00:00",
        "00:30",
        "01:00",
        "01:30",
        "02:00",
        "02:30",
        "03:00",
        "03:30",
        "04:00",
        "04:30",
        "05:00",
        "05:30",
        "06:00",
        "06:30",
        "07:00",
        "07:30",
        "08:00",
        "08:30",
        "09:00",
        "09:30",
        "10:00",
        "10:30",
        "11:00",
        "11:30",
        "12:00",
        "12:30",
        "13:00",
        "13:30",
        "14:00",
        "14:30",
        "15:00",
        "15:30",
        "16:00",
        "16:30",
        "17:00",
        "17:30",
        "18:00",
        "18:30",
        "19:00",
        "19:30",
        "20:00",
        "20:30",
        "21:00",
        "21:30",
        "22:00",
        "22:30",
        "23:00",
        "23:30",
      ],

      todayDate: new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
        .toISOString()
        .substr(0, 10),

      //labels ของข้อมูลพนักงาน
      infoRows: [
        [
          { label: "ชื่อ-นามสกุล", key: "employeeName" },
          { label: "รหัสพนักงาน", key: "id" },
        ],
        [
          { label: "ตำแหน่ง", key: "orgChartName" },
          { label: "สังกัด", key: "department" },
        ],
        [
          { label: "บริษัท", key: "company" },
          { label: "วันที่เริ่มงาน", key: "startwork" },
        ],
        [
          { label: "ชื่อหัวหน้า", key: "employerName" },
          { label: "รหัสหัวหน้า", key: "employer" },
        ],
      ],

      leaveDurationOptions: [
        "ลาทั้งวัน",
        "ลาครึ่งวันเช้า",
        "ลาครึ่งวันบ่าย",
        "ลาเป็นชั่วโมง",
      ],
      //---------------file----------------
      selectedFile: null, // สำหรับไฟล์เดียว (ถ้าต้องใช้)
      attachments: [], // สำหรับหลายไฟล์
      isDragging: false, // สำหรับ effect ตอน drag & drop
    };
  },

  // ----------------------------------------------------------------------------methods------------------------------------------------------------
  methods: {
    // เก็บข้อมูลพนักงาน
    getUserData() {
      const user = localStorage.getItem("currentUser");
      if (user) {
        this.userdata = JSON.parse(user);
        this.newLeave.created_by = this.userdata.id;

        this.employeeInfo = {
          ...this.userdata,
          todayDate: this.$formatDate(new Date()),
          startwork: this.$formatDate(new Date(this.userdata.startwork)),
        };
      } else {
        console.warn("ยังไม่มีข้อมูลผู้ใช้ใน localStorage");
      }
    },
    async getInitialLeaveTypes() {
      try {
        const res = await this.$axios.$post("/leave-type/getLeaveTypes");
        if (res.code === 1) {
          const currentYear = new Date().getFullYear();
          // console.log("getInitialLeaveTypes", res.result);
          this.allLeaveData = res.result
            .filter((type) => Number(type.is_deleted) === 0)
            .map((type) => ({
              id: type.id,
              name_th: type.name_th,
              description: type.description,
              years: currentYear,
              total_quota: 0,
              used_quota: 0,
              remain_quota: 0,
              lastMax: 0,
              lastRemain: 0,
              progress: 0,
              carry_over: 0,
              formatted_max_Time: "0 วัน",
              formatted_use_Time: "0 วัน",
              formatted_remain_Time: "0 วัน",
              formatted_last_yearmax_Time: "0 วัน",
              formatted_last_yearremain_Time: "0 วัน",
            }));
          this.years = [currentYear + 543];
          // console.log("allLeaveData", this.allLeaveData);
        }
      } catch (e) {
        this.$swal({
          icon: "warning",
          title: "แจ้งเตือน",
          text: e.message || "ไม่สามารถดึงข้อมูลได้",
        })
      }
    },
    async searchEmployee() {
      if (!this.searchEmployeeId) {
        this.$swal({
          icon: "warning",
          title: "แจ้งเตือน",
          text: "กรุณากรอกรหัสพนักงาน",
        });
        return;
      }
      try {
        this.$Notiflix.loadingWithWord("กำลังค้นหา...");
        const allEMP = await this.$axios.$post("/Leave-type/get_All_employee");

        if (allEMP.code == 1) {
          this.employeeInfo.employerName = allEMP.result[0];

          this.targetEmployee = allEMP.result.find(
            (emp) => emp.id === this.searchEmployeeId
          );

          if (!this.targetEmployee) {
            this.$swal({
              icon: "warning",
              title: "แจ้งเตือน",
              text: "ไม่พบรหัสพนักงาน",
            });
            return;
          }
        }
        const res = await this.$axios.$post("/leave-type/getProgressFromView", { employee: this.targetEmployee, });
        // console.log("getProgressFromView", res.result);
        if (res.code === 1) {

          this.allLeaveData = res.result;

          this.employeeInfo = {
            ...this.targetEmployee,
            empName: this.targetEmployee.employeeName,
            employee_code: this.targetEmployee.id,
            position_name: this.targetEmployee.orgChartName,
            department_name: this.targetEmployee.department,
            company_name: this.targetEmployee.company,
            startwork: this.$formatDate(new Date(this.targetEmployee.startwork || new Date())),
            employer: this.targetEmployee.employer || "-",
            employerName: this.targetEmployee.employerName || "-",
          };
          this.formattime();

          if (this.allLeaveData.length > 0) {
            const uniqueYears = [...new Set(this.allLeaveData.map((item) => item.years)),];
            this.years = uniqueYears.sort((a, b) => b - a).map((y) => y + 543);

            const currentSelYearAD = this.searchByYear - 543;
            if (!uniqueYears.includes(currentSelYearAD)) {
              this.searchByYear = uniqueYears[0] + 543;
            }
          } else {
            this.years = [new Date().getFullYear() + 543];
          }
          this.isTargetLoaded = true;
        } else {
          this.targetEmployee = null;
          this.isTargetLoaded = false;
          this.$swal({
            icon: "error",
            title: "ไม่พบข้อมูล",
            text: "ไม่พบพนักงานรหัสนี้ หรือยังไม่มีข้อมูลการลา",
          });
          this.getInitialLeaveTypes();
        }
      } catch (error) {
        this.$swal({ icon: "error", title: "ผิดพลาด", text: error.message });
      } finally {
        this.$Notiflix.remove();
      }
    },
    openCreateLeaveDialog() {
      if (!this.isTargetLoaded) return;
      this.createLeaveDialog = true;
    },
    openInfo(leave) {
      if (!leave) return;
      this.selectedLeave_detail = leave;
      this.infoDialog = true;
    },

    // -------------------------------------header getProgressFromView------------------------------------- //
    // รับข้อมูล Progress จากตาราง Views
    getProgressColor(value) {
      if (value < 30) return "#FF4D4F";
      if (value < 80) return "#FDBF44";
      return "#52C41A";
    },

    formattime() {
      const convertHours = (value) => {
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

        if (temp.length === 0) return "0 วัน.";
        return temp.join(" ");
      };

      this.allLeaveData.forEach((item) => {
        // console.log("item", item);

        if (!item.total_quota) {
          item.formatted_max_Time = "0 วัน";
          item.formatted_use_Time = "0 วัน";
          item.formatted_remain_Time = "0 วัน";
          item.progress = 0;
        } else {
          item.formatted_max_Time = convertHours(item.total_quota);
          item.formatted_use_Time = convertHours(item.used_quota);
          item.formatted_remain_Time = convertHours(item.remain_quota);
          // item.progress = (item.remain_quota / item.total_quota) * 100;
        }
        item.formatted_last_yearmax_Time = convertHours(item.lastMax);
        item.formatted_last_yearremain_Time = convertHours(item.lastRemain);

        // หลอดวันลาสะสม (% คงเหลือ)
        if (item.lastMax > 0) {
          // item.carry_progress = (item.lastRemain / item.lastMax) * 100;
          item.carry_over = true;
        } else {
          item.carry_progress = 0;
          item.carry_over = false;
        }
      });
    },
    // -------------------------------------form สร้างใบลา------------------------------------- //
    async createLeave() {
      try {
        this.newLeave.type = this.checkTypeId();
        //-------------------------------คำนวณ Remain------------------------
        if (this.newLeave.count_leave === "ลาทั้งวัน") {
          this.startTime = null;
          this.endTime = null;
          this.update.diffhours = this.calculateWorkingDays(this.startDate, this.endDate);
        }

        if (this.newLeave.count_leave === "ลาครึ่งวันเช้า") {
          this.endDate = this.startDate;
          this.startTime = "08:30";
          this.endTime = "12:00";
          this.update.diffhours = 3.5;
        }
        if (this.newLeave.count_leave === "ลาครึ่งวันบ่าย") {
          this.endDate = this.startDate;
          this.startTime = "13:00";
          this.endTime = "17:30";
          this.update.diffhours = 4.5;
        }
        if (this.newLeave.count_leave === "ลาเป็นชั่วโมง") {
          this.endDate = this.startDate;
          this.startTime = this.time.leaveTimeStart;
          this.endTime = this.time.leaveTimeEnd;
        }
        if (!this.cal_remain()) return;
        this.update.leave_type_id = this.newLeave.type;
        // created_by = ID คนทำรายการ (HR)
        this.newLeave.created_by = this.userdata.id;
        // emp_id = พนักงานที่ถูกลาให้
        this.update.emp_id = this.targetEmployee.id;
        this.combinedtime();
        const changes = {};
        //  ตรวจสอบปี
        this.update.leave_years = new Date(this.startDate).getFullYear();

        Object.keys(this.newLeave).forEach((x) => {
          if (this.newLeave[x] !== null) changes[x] = this.newLeave[x];
        });
        const approve = {
          reason: this.newLeave.reason,
          org_chart: this.employeeInfo.position_name || "HR (ลาแทน)",
          approve_emp: this.targetEmployee.employer,
          level_position: this.userdata.position,
        };
        const Leave_dataALL = {
          insert_Leavedata: { ...changes },
          update_Leavedata: { ...this.update },
          insert_approve: { ...approve },
          admin_id: this.userdata.id,
        };
        const res = await this.$axios.$post("/leave-type/createLeave", Leave_dataALL);
        if (res.code === 1) {
          await this.$swal({
            icon: "success",
            title: "บันทึกสำเร็จ",
            text: `สร้างใบลาให้คุณ ${this.targetEmployee.employeeName} เรียบร้อยแล้ว`,
            confirmButtonText: "ตกลง",
            timer: 3000,
            scrollbarPadding: false,
            didOpen: (popup) => {
              popup.style.borderRadius = "35px";
            },
          });
          const typeId = this.newLeave.type;
          const index = this.allLeaveData.findIndex((x) => x.id === typeId);
          if (index !== -1) {
            let updatedItem = { ...this.allLeaveData[index] };
            updatedItem.remain_quota = this.update.remain;
            updatedItem.lastRemain = this.update.lastRemain;
            // อัปเดต used_quota ด้วย
            updatedItem.used_quota = updatedItem.total_quota - updatedItem.remain_quota;
            this.$set(this.allLeaveData, index, updatedItem);
            this.formattime();
          }

          (this.startDate = null),
            (this.endDate = null),
            (this.startTime = null),
            (this.endTime = null),
            (this.newLeave = {
              end: 0,
              start: 0,
              reason: "",
              type: "",
              count_leave: "",
              created_by: this.userdata.id,
              // attachments: [],
            });
          (this.update = {
            lastRemain: 0,
            remain: 0,
            leave_type_id: 0,
            diffhours: 0,
          }),
            (this.createLeaveDialog = false);
          this.$refs.observer.reset();
          this.searchEmployee();
        } else {
          this.$swal({
            icon: "error",
            title: "เกิดข้อผิดพลาด",
            text: res.message || "ไม่สามารถบันทึกข้อมูลได้",
            confirmButtonText: "ปิด",
            timer: 3000,
            scrollbarPadding: false,
            didOpen: (popup) => {
              popup.style.borderRadius = "35px";
            },
          });
        }
      } catch (err) {
        this.$swal({
          icon: "error",
          title: "เกิดข้อผิดพลาด",
          text:
            err.response?.data?.message || "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้",
          confirmButtonText: "ปิด",
          timer: 3000,
          scrollbarPadding: false,
          didOpen: (popup) => {
            popup.style.borderRadius = "35px";
          },
        });
      }
    },
    checkTypeId() {
      const item = this.filtered.find((x) => x.name_th === this.newLeave.type);
      if (item) {
        this.max_remain.remain = item.formatted_remain_Time;
        this.max_remain.Lastmax = item.formatted_last_yearmax_Time;
        this.max_remain.remain_use = item.formatted_use_Time;
        return item.id;
      }
    },
    cal_remain() {
      if (this.newLeave.count_leave === "ลาเป็นชั่วโมง") {
        this.update.diffhours = this.calculateNetHours(this.time.leaveTimeStart, this.time.leaveTimeEnd);
      }
      const diff = this.update.diffhours;

      if (!diff || diff <= 0) {
        let title = "ยังไม่ได้เลือกช่วงเวลา";
        let text = "กรุณาเลือกช่วงเวลาที่ต้องการลา";
        if (this.startDate) {
          title = "วันลาเป็น 0 วัน";
          text =
            "ช่วงเวลาที่เลือกตรงกับวันหยุด (เสาร์-อาทิตย์) หรือไม่มีวันทำงาน";
        }
        this.$swal({
          icon: "warning",
          title: title,
          text: text,
          scrollbarPadding: false,
          didOpen: (popup) => {
            popup.style.borderRadius = "35px";
          },
        });
        return false;
      }

      const item = this.filtered.find((x) => x.id === this.newLeave.type);
      if (!item) return false;

      const itemlastRemain = parseFloat(item.lastRemain);
      const itemremain = parseFloat(item.remain);

      if (itemremain <= 0 && itemlastRemain <= 0) {
        this.update.lastRemain = 0;
        this.update.remain = 0;

        this.$swal({
          icon: "warning",
          title: "ไม่สามารถลาได้",
          text: "วันลาคุณไม่เหลือแล้ว",
          confirmButtonText: "ปิด",
          scrollbarPadding: false,
          didOpen: (popup) => {
            popup.style.borderRadius = "35px";
          },
        });
        return false;
      }

      // ใช้ lastRemain ก่อน
      if (itemlastRemain > 0 && diff < itemlastRemain) {
        this.update.lastRemain = itemlastRemain - diff;
        this.update.remain = itemremain;
      }
      // diff >= lastRemain
      else if (itemlastRemain > 0) {
        const useRemain = diff - itemlastRemain;
        this.update.lastRemain = 0;
        this.update.remain = itemremain - useRemain;
      }
      // lastRemain = 0 → ใช้ remain อย่างเดียว
      else {
        this.update.lastRemain = 0;
        this.update.remain = itemremain - diff;
      }

      // ป้องกันค่าติดลบ
      if (this.update.remain < 0) {
        this.update.remain = 0;
        this.$swal({
          icon: "warning",
          title: "ไม่สามารถลาได้",
          text: "วันลาคุณไม่เหลือแล้ว",
          confirmButtonText: "ปิด",
          scrollbarPadding: false,
          didOpen: (popup) => {
            popup.style.borderRadius = "35px";
          },
        });
        return false;
      }
      return true;
    },
    combinedtime() {
      // รวม startDate + startTime
      if (this.startDate && this.startTime) {
        this.newLeave.start = `${this.startDate} ${this.startTime}`;
      } else if (this.startDate) {
        this.newLeave.start = this.startDate;
      } else if (this.startTime) {
        this.newLeave.start = this.startTime;
      }
      // รวม endDate + endTime
      if (this.endDate && this.endTime) {
        this.newLeave.end = `${this.endDate} ${this.endTime}`;
      } else if (this.endDate) {
        this.newLeave.end = this.endDate;
      } else if (this.endTime) {
        this.newLeave.end = this.endTime;
      }
    },

    // ---- -------------------------- Handle file selection ChatGPT เจนมาพี่ยังไม่ได้สอน -------------------------- ---- //
    handleFileSelect(event) {
      const files = Array.from(event.target.files);
      this.attachments.push(...files);
      this.isDragging = false;
    },

    handleDrop(event) {
      const files = Array.from(event.dataTransfer.files);
      this.attachments.push(...files);
      this.isDragging = false;
    },

    removeFile(index) {
      this.attachments.splice(index, 1);
    },
    uploadFiles() {
      // ตัวอย่าง: แสดงชื่อไฟล์ก่อนอัปโหลด
      alert("กำลังอัปโหลด:\n" + this.attachments.map((f) => f.name).join("\n"));
      // ถ้าจะอัปโหลดจริง ให้ใช้ FormData + axios/fetch
    },

    onFileSelected(file) {
      console.log("เลือกไฟล์:", file);
    },

    uploadFile() {
      if (!this.selectedFile) return;
      // ตัวอย่าง: อัปโหลดไฟล์ไป server
      console.log("กำลังอัปโหลด:", this.selectedFile.name);
      alert(`อัปโหลดไฟล์: ${this.selectedFile.name} เรียบร้อยแล้ว`);
    },

    // ---- -------------------------------------------------calculateWorkingDays-------------------------------------- ---- //

    // ฟังก์ชันคำนวณวันทำงาน (ไม่รวมเสาร์-อาทิตย์)
    calculateWorkingDays(start, end) {
      let count = 0;
      let curDate = new Date(start);
      const lastDate = new Date(end);

      while (curDate <= lastDate) {
        count++;
        curDate.setDate(curDate.getDate() + 1);
      }
      return count * 8;
    },
    calculateNetHours(startTime, endTime) {
      const [sh, sm] = startTime.split(":").map(Number);
      const [eh, em] = endTime.split(":").map(Number);

      let startMin = sh * 60 + sm;
      let endMin = eh * 60 + em;

      const lunchStart = 12 * 60;
      const lunchEnd = 13 * 60;
      // ถ้าเวลาเริ่มอยู่ในช่วงพักเที่ยง ให้ปัดไปเริ่ม 13:00
      if (startMin >= lunchStart && startMin < lunchEnd) startMin = lunchEnd;
      // ถ้าเวลาจบอยู่ในช่วงพักเที่ยง ให้ปัดจบแค่ 12:00
      if (endMin > lunchStart && endMin <= lunchEnd) endMin = lunchStart;

      let diff = endMin - startMin;

      // ถ้าช่วงเวลาครอบคลุมช่วงพักเที่ยง ให้หักออก 60 นาที
      if (startMin < lunchStart && endMin > lunchStart) { diff -= 60; }
      if (diff < 0) return 0;
      return diff / 60;
    },
  },
  computed: {
    leaveTypesCurrentYear() {
      const currentYear = new Date().getFullYear();
      return this.leavedata.filter((x) => x.years == currentYear);
    },
    filtered() {
      if (!this.searchByYear || !this.allLeaveData.length) return [];
      const targetYear = this.searchByYear - 543;

      // console.log("filtered", this.allLeaveData);
      return this.allLeaveData.filter((item) => item.years == targetYear);
    },
    //-------------------------form---------------------------
    leaveTypeOptions() {
      return Array.isArray(this.filtered)
        ? this.filtered.map((item) => item.name_th)
        : [];
    },
    //  แสดงวันที่เริ่มต้น
    formattedStartDate() {
      if (!this.startDate) return "";
      const [year, month, day] = this.startDate.split("-");
      return `${day}/${month}/${year}`;
    },
    //  แสดงวันที่สิ้นสุด
    formattedEndDate() {
      if (!this.endDate) return "";
      const [year, month, day] = this.endDate.split("-");
      return `${day}/${month}/${year}`;
    },
    todayDateDisplay() {
      return new Date().toLocaleDateString("th-TH", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
    },
  },
  mounted() {
    this.getUserData();
    this.getInitialLeaveTypes();
  },
};
</script>

<!-- // ----------------------------------------------------------------------------style------------------------------------------------------------ -->
<style scoped>
::v-deep .theme--light.v-data-table>.v-data-table__wrapper>table>thead>tr>th {
  color: rgba(0, 0, 0, 0.6);
  background-color: #f9fafb;
}

::v-deep .theme--light.v-data-table>.v-data-table__wrapper>table>thead>tr:last-child>th {
  border-bottom: none;
}

.btn-TakeLeave {
  border-radius: 10px;
  height: 40px !important;
}

.gap-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.card-leave {
  border-radius: 24px;
  padding: auto;
}

.custom-title {
  font-family: "Sarabun", sans-serif;
  color: #0863b6;
  font-weight: 700;
  font-size: 16px;
  line-height: 24px;
  letter-spacing: 0;
  text-align: center;
  display: block;
}

.btn-pri {
  border-radius: 10px;
  height: 40px !important;
  width: 100px !important;
}

.cart_title {
  padding: 0px 8px;
}

.dialog_option {
  border-radius: 16px !important;
}

.progress-wrapper {
  position: relative;
}

.overlay-progress {
  height: 12px !important;
  border-radius: 8px !important;
  position: absolute;
  top: 0;
  left: 0;
}

.text-head {
  font-size: 18px;
  align-items: center;
  font-weight: 700;
  color: #0863b6;
  padding: 10px;
}

/*  -------------------------------- Progress ------------------------------- */
.card-take_leave {
  border-radius: 8px;
  padding: 16px;
  width: 33%;
}

.text-content {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
  margin-bottom: 8px;
}

.remaining-container {
  display: flex;
  justify-content: space-between;
  width: 100%;
}

.custom-progress {
  height: 12px !important;
  border-radius: 12px !important;
  margin: 4px 0 !important;
}

.remaining-days {
  font-size: 12px;
  color: #555454;
}

.list-item {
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

.take_leave {
  justify-content: flex-start;
  flex-wrap: wrap;
  padding: 16px;
}

.card_dialog_content {
  padding: 16px;
  display: flex;
  align-content: center;
}

/* ---------------------------------------------------------------------table leave --------------------------------------------------------------------- */
::v-deep .v-data-table td {
  background-color: #ffffff;
}

::v-deep .v-data-table th {
  background-color: #fafafa !important;
}

/* ---------------------------------------------------------------------dialog leave --------------------------------------------------------------------- */
.dialog-header {
  border-bottom: 1px solid #e0e0e0;
}

.text-head-blue {
  font-size: 16px;
  font-weight: 600;
  color: #0863b6;
}

.text-info {
  font-size: 14px;
  color: #333;
}

.info-row {
  margin-bottom: 8px;
}

.text-info-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 4px;
  display: flex;
}

.text-info-value {
  color: #000;
  font-weight: 500;
  margin-left: 8px;
}

.input-label {
  font-size: 14px;
  color: #666;
  margin-bottom: 4px;
}

.upload-container {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
}

.upload-container .file-list {
  width: 80%;
  margin-top: 12px;
}

.upload-card {
  padding: 10px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  border: 2px dashed #4a90e2;
  border-radius: 8px;
  background-color: #e6eff8;
  transition: background-color 0.2s, border-color 0.2s;
  width: 80%;
}

.upload-card.dragging {
  background-color: #e3f2fd;
  border-color: #0863b6;
}

.btn-primary {
  border-radius: 10px;
  width: 120px;
  height: 40px !important;
}

/*  ==================== box_infomation ==================== */
.box_infomation {
  margin: 10px;
  background-color: rgba(231, 231, 231, 0.3);
  padding: 20px;
  border-radius: 20px;
  border: 1px solid rgb(121, 121, 121);
}
</style>
