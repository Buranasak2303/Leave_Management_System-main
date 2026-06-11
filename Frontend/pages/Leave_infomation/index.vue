<template>
    <v-container class="gap-container">
        <!-- ================== TOP CARD SUMMARY ================== -->

        <v-row class="top-box ma-0">
            <v-col v-for="card in cardList" :key="card.id" class="card-summary"
                :class="{ active: activeBox === card.id }" @click="selectCard(card)"
                :style="activeBox === card.id ? activeStyle(card) : {}">
                <div class="card-content">
                    <div class="icon-box" :style="{ backgroundColor: card.color }">
                        <v-icon :color="card.fontcolor" size="50">{{ card.icon }}</v-icon>
                    </div>

                    <div class="text-content">
                        <div class="card-label">{{ card.label }}</div>
                        <div class="card-value">{{ card.value }}</div>
                    </div>
                </div>
            </v-col>
        </v-row>

        <!-- ================== TOP SECTION ================== -->
        <v-container class="card-company" fluid>
            <!-- ================== FILTER ================== -->
            <v-row class="mb-4" align="center">
                <!-- Search -->
                <v-col cols="12" md="3" class="px-1 pl-2">
                    <v-text-field v-model="search" placeholder="ค้นหาหมายเลขเอกสาร" dense outlined clearable
                        hide-details append-icon="mdi-magnify" />
                </v-col>

                <!-- ประเภทการลา -->
                <v-col cols="12" md="3" class="pa-2">
                    <v-row no-gutters align="center">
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
                    <v-row no-gutters align="center">
                        <v-col cols="auto">
                            <span class="filter-label mr-1">เดือน :</span>
                        </v-col>
                        <v-col>
                            <v-select dense outlined hide-details :items="months" v-model="month_" />
                        </v-col>
                    </v-row>
                </v-col>
                <!-- ปี -->
                <v-col cols="12" md="2" class="pa-2">
                    <v-row no-gutters align="center">
                        <v-col cols="auto">
                            <span class="filter-label mr-1">ปี :</span>
                        </v-col>
                        <v-col>
                            <v-select dense outlined hide-details :items="years" v-model="year_" />
                        </v-col>
                    </v-row>
                </v-col>
                <!-- ปุ่มค้นหา -->
                <v-col cols="12" md="1" class="text-right">
                    <v-btn block color="#1976D2" class="white--text" elevation="0" @click="applyAllFilters()">
                        ค้นหา
                    </v-btn>
                </v-col>
            </v-row>

            <!-- ================== TABLE ================== -->
            <v-data-table class="mt-4 elevation-0" :search="search" :headers="headers" :items="LeaveInfo"
                item-key="index">
                <!-- คอลัมน์ สถานะ -->
                <template v-slot:item.sts="{ item }">
                    <v-chip class="status-badge" :class="getStatus(item.sts).class">
                        {{ getStatus(item.sts).text }}
                    </v-chip>
                </template>

                <!-- คอลัมน์ เวลาเริ่ม -->
                <template v-slot:item.range="{ item }">
                    <span class="range-cell">
                        {{ item.start }} - <br />
                        {{ item.end }}
                    </span>
                </template>

                <!-- Action Button ... -->
                <template v-slot:item.actions="{ item }">
                    <v-menu offset-y>
                        <template v-slot:activator="{ on, attrs }">
                            <v-btn icon v-bind="attrs" v-on="on">
                                <v-icon small>mdi-dots-vertical</v-icon>
                            </v-btn>
                        </template>

                        <v-list>
                            <v-list-item @click="openDetail(item)">
                                <v-list-item-icon>
                                    <v-icon small>mdi-eye-outline</v-icon>
                                </v-list-item-icon>
                                <v-list-item-title>ดูรายละเอียด</v-list-item-title>
                            </v-list-item>

                            <v-list-item v-if="item.sts === 1" @click="openFileUpload(item)">
                                <v-list-item-icon>
                                    <v-icon small>mdi-upload</v-icon>
                                </v-list-item-icon>
                                <v-list-item-title>แนบไฟล์เพิ่มเติม</v-list-item-title>
                            </v-list-item>

                            <v-list-item v-if="item.sts === 1" @click="openCancelDialog(item)">
                                <v-list-item-icon>
                                    <v-icon small>mdi-close-circle-outline</v-icon>
                                </v-list-item-icon>
                                <v-list-item-title>ยกเลิกรายการลา</v-list-item-title>
                            </v-list-item>
                        </v-list>
                    </v-menu>
                </template>
            </v-data-table>
        </v-container>

        <!-- ===================== DETAIL DIALOG ===================== -->
        <v-dialog v-model="detailDialog" max-width="800px" persistent>
            <v-card class="dialog_option" style="max-height: 80vh; overflow-y: auto; border-radius: 24px">
                <!-- ================= HEADER ================= -->
                <v-card-title class="px-5 py-3 dialog-header" style="
            background-color: #cddff0;
            display: flex;
            justify-content: center;
            align-items: center;
            font-weight: 600;
            font-size: 20px;
            color: #0863b6;
            position: relative;
          ">
                    <span class="custom-title">รายละเอียดการลา</span>
                    <v-btn icon color="#0863B6" @click="detailDialog = false" style="position: absolute; right: 12px">
                        <v-icon>mdi-close</v-icon>
                    </v-btn>
                </v-card-title>

                <v-card-text class="pa-5">
                    <!-- ================= ข้อมูลผู้ลา ================= -->
                    <p style="
              color: #1976d2;
              font-weight: 600;
              margin-bottom: 12px;
              margin-top: 0;
              font-size: 16px;
            ">
                        ข้อมูลผู้ลา
                    </p>

                    <v-row dense class="ma-0 pa-0">
                        <!-- LEFT COLUMN -->
                        <v-col cols="12" md="6">
                            <v-row class="ma-0 pa-0 mb-1">
                                <v-col cols="4" class="py-0">
                                    <p class="text-info-label" style="margin: 0">ชื่อ-นามสกุล</p>
                                </v-col>
                                <v-col cols="8" class="py-0">
                                    <p class="text-info-value" style="font-weight: bold; margin: 0">
                                        : {{ userdata.employeeName }}
                                    </p>
                                </v-col>
                            </v-row>

                            <v-row class="ma-0 pa-0 mb-1">
                                <v-col cols="4" class="py-0">
                                    <p class="text-info-label" style="margin: 0">ตำแหน่ง</p>
                                </v-col>
                                <v-col cols="8" class="py-0">
                                    <p class="text-info-value" style="font-weight: bold; margin: 0">
                                        : {{ userdata.department }}
                                    </p>
                                </v-col>
                            </v-row>

                            <v-row class="ma-0 pa-0 mb-1">
                                <v-col cols="4" class="py-0">
                                    <p class="text-info-label" style="margin: 0">บริษัท</p>
                                </v-col>
                                <v-col cols="8" class="py-0">
                                    <p class="text-info-value" style="font-weight: bold; margin: 0">
                                        : {{ userdata.company }}
                                    </p>
                                </v-col>
                            </v-row>

                            <v-row class="ma-0 pa-0 mb-1">
                                <v-col cols="4" class="py-0">
                                    <p class="text-info-label" style="margin: 0">ชื่อหัวหน้า</p>
                                </v-col>
                                <v-col cols="8" class="py-0">
                                    <p class="text-info-value" style="font-weight: bold; margin: 0">
                                        : {{ userdata.employerName }}
                                    </p>
                                </v-col>
                            </v-row>
                        </v-col>

                        <!-- RIGHT COLUMN -->
                        <v-col cols="12" md="6">
                            <v-row class="ma-0 pa-0 mb-1">
                                <v-col cols="4" class="py-0">
                                    <p class="text-info-label" style="margin: 0">รหัสพนักงาน</p>
                                </v-col>
                                <v-col cols="8" class="py-0">
                                    <p class="text-info-value" style="font-weight: bold; margin: 0">
                                        : {{ userdata.id }}
                                    </p>
                                </v-col>
                            </v-row>

                            <v-row class="ma-0 pa-0 mb-1">
                                <v-col cols="4" class="py-0">
                                    <p class="text-info-label" style="margin: 0">สังกัด</p>
                                </v-col>
                                <v-col cols="8" class="py-0">
                                    <p class="text-info-value" style="font-weight: bold; margin: 0">
                                        : {{ userdata.department }}
                                    </p>
                                </v-col>
                            </v-row>

                            <v-row class="ma-0 pa-0 mb-1">
                                <v-col cols="4" class="py-0">
                                    <p class="text-info-label" style="margin: 0">
                                        วันที่เริ่มงาน
                                    </p>
                                </v-col>
                                <v-col cols="8" class="py-0">
                                    <p class="text-info-value" style="font-weight: bold; margin: 0">
                                        : {{ userdata.startwork }}
                                    </p>
                                </v-col>
                            </v-row>

                            <v-row class="ma-0 pa-0 mb-1">
                                <v-col cols="4" class="py-0">
                                    <p class="text-info-label" style="margin: 0">รหัสหัวหน้า</p>
                                </v-col>
                                <v-col cols="8" class="py-0">
                                    <p class="text-info-value" style="font-weight: bold; margin: 0">
                                        : {{ userdata.employer }}
                                    </p>
                                </v-col>
                            </v-row>
                        </v-col>
                    </v-row>

                    <!-- ================= รายละเอียดการลา ================= -->
                    <p style="
              color: #1976d2;
              font-weight: 600;
              margin-bottom: 12px;
              margin-top: 16px;
              font-size: 16px;
            ">
                        รายละเอียดการขอลา
                    </p>

                    <div class="info-row" style="display: flex; align-items: center; margin-bottom: 6px">
                        <span class="info-label" style="width: 150px; font-weight: 500">สถานะ</span>
                        <span class="info-value" style="font-weight: 600">
                            :
                            <span style="margin-left: 15px">
                                <v-chip small :class="getStatus(selected_row?.sts).class">
                                    {{ getStatus(selected_row?.sts).text }}
                                </v-chip>
                            </span>
                        </span>
                    </div>

                    <div class="info-row" style="display: flex; align-items: center; margin-bottom: 6px">
                        <span class="info-label" style="width: 150px; font-weight: 500">วันที่ทำรายการ</span>
                        <span class="info-value" style="font-weight: 600">
                            :
                            <span style="margin-left: 15px">{{
                                selected_row?.created_at
                                }}</span>
                        </span>
                    </div>

                    <div class="info-row" style="display: flex; align-items: center; margin-bottom: 6px">
                        <span class="info-label" style="width: 150px; font-weight: 500">วันที่อนุมัติ</span>
                        <span class="info-value" style="font-weight: 600">
                            :
                            <span style="margin-left: 15px">{{
                                selected_row?.ap_action_at
                                }}</span>
                        </span>
                    </div>

                    <div class="info-row" style="display: flex; align-items: center; margin-bottom: 6px">
                        <span class="info-label" style="width: 150px; font-weight: 500">ผู้อนุมัติ</span>
                        <span class="info-value" style="font-weight: 600">
                            :
                            <span style="margin-left: 15px">{{
                                selected_row?.ap_action_by
                                }}</span>
                        </span>
                    </div>

                    <div class="info-row" style="display: flex; align-items: center; margin-bottom: 6px">
                        <span class="info-label" style="width: 150px; font-weight: 500">ประเภทการลา</span>
                        <span class="info-value" style="font-weight: 600">
                            :
                            <span style="margin-left: 15px">{{ selected_row?.name_th }}</span>
                        </span>

                        <span class="info-label ml-8"
                            style="width: 150px; font-weight: 500; margin-left: 20px">ช่วงเวลาการลา</span>
                        <span class="info-value" style="font-weight: 600">
                            :
                            <span style="margin-left: 15px">{{
                                selected_row?.Time_used
                                }}</span>
                        </span>
                    </div>

                    <div class="info-row" style="display: flex; align-items: center; margin-bottom: 6px">
                        <span class="info-label" style="width: 150px; font-weight: 500">วันที่ลา</span>
                        <span class="info-value" style="font-weight: 600">
                            :
                            <span style="margin-left: 15px">
                                ({{ selected_row?.start }} - {{ selected_row?.end }})
                            </span>
                        </span>
                    </div>

                    <div class="info-row" style="display: flex; align-items: center; margin-bottom: 6px">
                        <span class="info-label" style="width: 150px; font-weight: 500">เอกสารแนบ</span>
                        <span class="info-value" style="font-weight: 600">
                            : <span style="margin-left: 15px">ไม่มีไฟล์แนบ</span>
                        </span>
                    </div>

                    <div class="info-row" style="display: flex; align-items: center; margin-bottom: 6px">
                        <span class="info-label" style="width: 150px; font-weight: 500">สิทธิ์การลาคงเหลือ</span>
                        <span class="info-value" style="font-weight: 600">
                            :
                            <span style="margin-left: 15px">{{
                                selected_row?.formatted_remain_Time
                                }}</span>
                        </span>
                    </div>

                    <!-- ================= ยอด ================= -->
                    <div class="text-center">
                        <p class="text-caption grey--text">
                            (ทั้งหมด : {{ selected_row?.formatted_max_Time }}, ใช้ไป :
                            {{ selected_row?.formatted_use_Time }})
                        </p>
                    </div>
                </v-card-text>
            </v-card>
        </v-dialog>

        <!-- ===================== FILE UPLOAD DIALOG ===================== -->
        <v-dialog v-model="uploadDialog" max-width="600px" persistent>
            <v-card style="border-radius: 24px">
                <!-- Header -->
                <v-card-title class="px-5 py-3" style="
            background-color: #cddff0;
            display: flex;
            justify-content: center;
            align-items: center;
            font-weight: 600;
            font-size: 20px;
            color: #0863b6;
            position: relative;
          ">
                    <span>เอกสารแนบเพิ่มเติม</span>
                    <v-btn icon color="#0863B6" @click="uploadDialog = false" style="position: absolute; right: 12px">
                        <v-icon>mdi-close</v-icon>
                    </v-btn>
                </v-card-title>

                <v-card-text class="pa-5">
                    <p style="
              font-weight: 600;
              margin-bottom: 16px;
              font-size: 18px;
              font-weight: 700;
            ">
                        เอกสารแนบ
                    </p>

                    <div @click="triggerFileInput" style="
              border: 2px dashed #1976d2;
              border-radius: 12px;
              padding: 40px 20px;
              text-align: center;
              cursor: pointer;
              background: #f8fbff;
            ">
                        <div style="margin-bottom: 16px">
                            <v-img :src="companyDefaultImage" max-width="80" max-height="80" contain
                                class="mx-auto"></v-img>
                        </div>
                        <p style="color: #1976d2; font-weight: 600; margin-bottom: 0">
                            อัปโหลดเอกสารแนบ
                        </p>
                    </div>

                    <p style="color: #e53935; font-size: 14px; margin: 8px 0 0 0">
                        * อัปโหลดเอกสารแนบได้ 1 ไฟล์เท่านั้น
                    </p>

                    <input ref="fileInput" type="file" style="display: none" @change="handleFileSelect"
                        accept=".pdf,.jpg,.jpeg,.png,.doc,.docx" />

                    <!-- Selected File Display -->
                    <div v-if="selectedFile" style="
              margin-top: 16px;
              padding: 12px;
              background: #f5f5f5;
              border-radius: 8px;
            ">
                        <div style="
                display: flex;
                align-items: center;
                justify-content: space-between;
              ">
                            <div style="display: flex; align-items: center; gap: 8px">
                                <v-icon color="#1976D2">mdi-file-document</v-icon>
                                <span style="font-weight: 500">{{ selectedFile.name }}</span>
                                <span style="color: #666; font-size: 14px">({{ formatFileSize(selectedFile.size)
                                    }})</span>
                            </div>
                            <v-btn icon small @click="removeFile">
                                <v-icon small color="#E53935">mdi-close</v-icon>
                            </v-btn>
                        </div>
                    </div>
                </v-card-text>

                <!-- Actions -->
                <v-card-actions class="px-5 pb-5 d-flex justify-center">
                    <v-btn outlined color="#1976D2" @click="uploadDialog = false"
                        style="border-radius: 8px; min-width: 100px">
                        ยกเลิก
                    </v-btn>
                    <v-btn color="#0863B6" class="white--text ml-3" @click="confirmUpload" :disabled="!selectedFile"
                        style="border-radius: 8px; min-width: 100px">
                        บันทึก
                    </v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>

        <!-- ===================== SUCCESS DIALOG ===================== -->
        <v-dialog v-model="successDialog" max-width="500px" persistent>
            <v-card style="border-radius: 24px">
                <v-card-title class="px-5 py-3" style="
            background-color: #cddff0;
            display: flex;
            justify-content: center;
            align-items: center;
            font-weight: 600;
            font-size: 20px;
            color: #0863b6;
            position: relative;
          ">
                    <span>เอกสารแนบเพิ่มเติม</span>
                    <v-btn icon color="#0863B6" @click="successDialog = false" style="position: absolute; right: 12px">
                        <v-icon>mdi-close</v-icon>
                    </v-btn>
                </v-card-title>

                <v-card-text class="pa-5 text-center">
                    <p style="font-weight: 600; margin-bottom: 16px; font-size: 16px">
                        เอกสารแนบ
                    </p>

                    <!-- Success Illustration -->
                    <div class="d-flex justify-center align-center py-8">
                        <v-img :src="companyDefaultImage" max-width="200" max-height="150" contain
                            class="mx-auto"></v-img>
                    </div>

                    <p style="color: #1976d2; font-weight: 600; margin-bottom: 24px">
                        อัปโหลดเอกสารสำเร็จ
                    </p>
                </v-card-text>
            </v-card>
        </v-dialog>

        <!-- ===================== CANCEL DIALOG ยกเลิกการลา ===================== -->
        <v-dialog v-model="cancelDialog" max-width="600px" persistent>
            <v-card class="dialog_option" style="
          max-height: 80vh;
          overflow-y: auto;
          border-radius: 24px;
          max-width: 600px;
          margin: 0 auto;
        ">
                <!-- Header -->
                <v-card-title class="px-5 py-3 dialog-header" style="
            background-color: #cddff0;
            display: flex;
            justify-content: center;
            align-items: center;
            font-weight: 600;
            font-size: 20px;
            color: #0863b6;
            position: relative;
          ">
                    <span class="custom-title">ยกเลิกการลา</span>
                    <v-btn icon color="#0863B6" @click="cancelDialog = false" style="position: absolute; right: 12px">
                        <v-icon>mdi-close</v-icon>
                    </v-btn>
                </v-card-title>

                <div class="d-flex justify-center align-center py-8">
                    <v-img :src="deleteImage" max-width="300" max-height="300" contain class="mx-auto"></v-img>
                </div>

                <!-- Message -->
                <v-card-text class="text-center px-6 pb-2">
                    <div class="text-body-1 mb-1">ต้องการยกเลิกรายการลาใช่หรือไม่</div>
                    <div class="text-body-2 grey--text">
                        คุณแน่ใจหรือไม่ที่ต้องการยกเลิกรายการลานี้
                    </div>
                </v-card-text>

                <!-- Reason Input -->
                <v-card-text class="px-6 pt-2">
                    <v-textarea v-model="cancelReason" placeholder="กรุณาระบุเหตุผลการยกเลิก" outlined rows="3" dense
                        hide-details></v-textarea>
                </v-card-text>

                <!-- Action Buttons -->
                <v-card-actions class="px-6 pb-6 pt-4 d-flex justify-center">
                    <v-btn outlined color="#1976D2" @click="cancelDialog = false"
                        style="border-radius: 8px; min-width: 100px">
                        ยกเลิก
                    </v-btn>

                    <v-btn color="#0863B6" class="white--text ml-3" @click="confirmCancel()"
                        :disabled="!cancelReason || !cancelReason.trim()" style="border-radius: 8px; min-width: 100px">
                        บันทึก
                    </v-btn>
                </v-card-actions>
            </v-card>
        </v-dialog>
    </v-container>
</template>

<script>
import deleteImg from "@/assets/img/Delete.png";
import companyDefaultImg from "@/assets/img/company_default.jpg";

export default {
    data() {
        return {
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
                    label: "อนุมัติแล้ว",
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
                    label: "ยกเลิก",
                    icon: "mdi-camera-document-off",
                    color: "#F2F2F2",
                    fontcolor: "#636363",
                    status: 4,
                },
            ],

            // เก็บประเภทรลา
            leaveType_: "ทั้งหมด",
            leaveTypeItems: [],

            // เก็บปีปัจจุบัน
            year_: new Date().getFullYear() + 543,
            years: [],

            // เก็บเดือนปัจจุบัน
            month_: "ทั้งหมด",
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

            // เก็บค่าค้นหาในตาราง
            search: "",
            headers: [
                {
                    text: "ลำดับ",
                    value: "row_num",
                    width: 60,
                    align: "center",
                },
                {
                    text: "เลขที่เอกสาร",
                    value: "doc_no",
                    width: 200,
                    align: "center",
                },
                {
                    text: "ประเภทการลา",
                    value: "name_th",
                    width: 160,
                    align: "center",
                },
                {
                    text: "ช่วงเวลาการลา",
                    value: "Time_used",
                    width: 120,
                    align: "center",
                },
                {
                    text: "เวลาเริ่ม",
                    value: "range",
                    width: 130,
                    align: "center",
                },
                {
                    text: "หัวหน้า",
                    value: "approve_emp",
                    width: 140,
                    align: "center",
                },
                {
                    text: "สถานะ",
                    value: "sts",
                    width: 150,
                    align: "center",
                },
                {
                    text: "จัดการ",
                    value: "actions",
                    width: 60,
                    align: "center",
                },
            ],

            // ===================== FILE UPLOAD =====================
            uploadDialog: false,
            successDialog: false,
            selectedFile: null,
            // isDragging: false,

            companyDefaultImage: companyDefaultImg,

            // ===================== CANCEL =====================
            cancelDialog: false,
            cancelReason: "",
            deleteImage: deleteImg,
            selectedCancelItem: null,

            detailDialog: false,
            selected_row: "",

            LeaveInfo: [],
            originalLeaveInfo: [],

            userdata: {},
        };
    },

    methods: {
        getUserData() {
            const user = localStorage.getItem("currentUser");
            if (user) {
                this.userdata = JSON.parse(user);
                this.userdata.startwork = this.$formatDate(this.userdata.startwork);
            } else {
                console.warn("ยังไม่มีข้อมูลผู้ใช้ใน localStorage");
            }
        },

        async getInfoFromView() {
            try {
                this.$Notiflix.loadingWithWord("กำลังโหลดข้อมูล...");
                const emp_id = { emp_id: this.userdata.id };

                const res = await this.$axios.$post(
                    "/leave-type/getInfoFromView",
                    emp_id
                );

                if (res.code === 1) {
                    this.$Notiflix.remove();

                    const rows = res.result;

                    const dataFormView = rows.map((item, index) => ({
                        ...item,
                        row_num: index + 1,
                        start: this.$formatDate(item.start),
                        end: this.$formatDate(item.end),
                        end__: item.end,
                        start__: item.start,
                        Time_used: this.caseTime(item.title, item.start, item.end),
                        created_at: this.$formatDate(item.created_at),

                        ap_action_by: this.findnameApprover(
                            item.ap_action_by,
                            item.approver_Name
                        ),
                        ap_action_at: this.$formatDate(item.ap_action_at),
                    }));

                    this.LeaveInfo = dataFormView;
                    this.originalLeaveInfo = dataFormView;

                    this.leaveTypeItems = [
                        "ทั้งหมด",
                        ...dataFormView.map((item) => item.name_th),
                    ];
                    this.years = [
                        "ทั้งหมด",
                        ...new Set(
                            dataFormView.flatMap((item) => {
                                const startYear = new Date(item.end__).getFullYear() + 543;
                                const endYear = new Date(item.start__).getFullYear() + 543;
                                return [startYear, endYear];
                            })
                        ),
                    ];

                    this.applyAllFilters();
                }
                this.$Notiflix.remove();
            } catch (err) {
                this.$Notiflix.remove();
                this.$swal({
                    icon: "error",
                    title: "เกิดข้อผิดพลาด",
                    text: err.message,
                    confirmButtonText: "ปิด",
                    scrollbarPadding: false,
                    didOpen: (popup) => {
                        popup.style.borderRadius = "35px";
                    },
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

        // ------------ toggle ของ card ------------
        selectCard(card) {
            if (this.activeBox === card.id) {
                this.activeBox = null;
                this.selectedStatus = 0;
                this.applyAllFilters();
                return;
            }

            this.activeBox = card.id;
            this.selectedStatus = card.status;
            this.applyAllFilters();
        },

        // ------------ กด card ให้เปลี่ยนสี ------------
        activeStyle(card) {
            return {
                outline: `2px solid ${card.fontcolor}`,
                background: card.color,
            };
        },

        // ------------------ ค้นหาของปุ่ม ------------------
        applyAllFilters() {
            // เริ่มจากข้อมูลต้นฉบับ
            let data = this.originalLeaveInfo;

            // ------ ประเภทการลา ------
            if (this.leaveType_ && this.leaveType_ !== "ทั้งหมด") {
                data = data.filter((item) => item.name_th === this.leaveType_);
            }

            // ------ ปี ------
            if (this.year_ && this.year_ !== "ทั้งหมด") {
                const selectedYearAD = parseInt(this.year_) - 543;

                data = data.filter((item) => {
                    const startDate = new Date(item.start__);
                    const endDate = new Date(item.end__);

                    return (
                        startDate.getFullYear() === selectedYearAD ||
                        endDate.getFullYear() === selectedYearAD
                    );
                });
            }

            // ------ เดือน ------
            if (this.month_ && this.month_ !== "ทั้งหมด") {
                const monthIndex = this.months.indexOf(this.month_);

                data = data.filter((item) => {
                    const startDate = new Date(item.start__);
                    const endDate = new Date(item.end__);

                    return (
                        startDate.getMonth() + 1 === monthIndex ||
                        endDate.getMonth() + 1 === monthIndex
                    );
                });
            }

            // ------ ตามสถานะ (id ของ card) ------
            if (this.selectedStatus !== 0) {
                data = data.filter((item) => item.sts === this.selectedStatus);
            }

            this.LeaveInfo = data;
        },

        // ------------------ status card ------------------
        getStatus(status) {
            switch (status) {
                case 1:
                    return { text: "รออนุมัติ", class: "status-wait" };
                case 2:
                    return { text: "อนุมัติแล้ว", class: "status-approved" };
                case 3:
                    return { text: "ไม่อนุมัติ", class: "status-reject" };
                case 4:
                    return { text: "ยกเลิก", class: "status-cancel" };
                default:
                    return { text: "-", class: "status-default" };
            }
        },

        // ---- เปิด Dialog ----
        openDetail(item) {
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

                // ถ้าไม่มีอะไรเลย เช่น value = 0 → แสดง 0 ชม.
                if (temp.length === 0) return "0 วัน.";

                return temp.join(" ");
            };
            this.selected_row = item;

            this.selected_row.formatted_max_Time = convertHours(item.total_quota);
            this.selected_row.formatted_use_Time = convertHours(item.used_quota);
            this.selected_row.formatted_remain_Time = convertHours(item.remain_quota);
            this.selected_row.formatted_last_yearmax_Time = convertHours(
                item.lastMax
            );
            this.selected_row.formatted_last_yearremain_Time = convertHours(
                item.lastRemain
            );
            this.detailDialog = true;
        },

        async openCancelDialog(item) {
            const warning = await this.$swal({
                title: "คำขออยู่ระหว่างการอนุมัติ",
                icon: "info",
                text: "คุณต้องการยกเลิกรายการลาใช่หรือไม่",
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

            if (warning.isConfirmed) {
                this.selectedCancelItem = {
                    status: 4,
                    request_id: item.request_id,
                    emp_id: item.created_by,
                };
                this.cancelReason = "";
                this.cancelDialog = true;
            }
        },

        async confirmCancel() {
            try {
                this.selectedCancelItem.reason = this.cancelReason;

                const targetItem = this.LeaveInfo.find(
                    (item) => item.request_id === this.selectedCancelItem.request_id
                );

                // ไม่ต้องใช้ approve_id เพราะยกเลิกเองใช้ emp_id พอ
                const payload = {
                    status: this.selectedCancelItem.status, // 4 = ยกเลิก
                    request_id: this.selectedCancelItem.request_id,
                    reason: this.selectedCancelItem.reason,
                    emp_id: this.selectedCancelItem.emp_id,
                    action_at: new Date(),
                    leave_type_id: targetItem.id,

                    ...(this.selectedCancelItem.status === 4
                        ? this.calculateQuotaReturn(targetItem)
                        : {}),
                    year: targetItem.year,
                };

                const res = await this.$axios.$post(
                    "/leave-type/cancle_and_approve_Leave",
                    payload
                );

                if (res.code == 1) {
                    this.cancelDialog = false;

                    this.$swal({
                        title: "สำเร็จ",
                        text: `ยกเลิกรายการลาเรียบร้อยแล้ว`,
                        icon: "success",
                        timer: 3000,
                        scrollbarPadding: false,
                        didOpen: (popup) => {
                            popup.style.borderRadius = "35px";
                        },
                    });

                    this.getInfoFromView();
                }
            } catch (err) {
                this.$swal({
                    icon: "error",
                    title: "เกิดข้อผิดพลาด",
                    text: err.message,
                    confirmButtonText: "ปิด",
                    scrollbarPadding: false,
                });
            }

            this.cancelReason = "";
        },

        calculateQuotaReturn(leave) {
            let leaveHours = 0;
            const type = leave.leaveTitle || leave.title;
            const start = leave.start__;
            const end = leave.end__;

            switch (type) {
                case "ลาครึ่งวันเช้า":
                    leaveHours = 3.5;
                    break;
                case "ลาครึ่งวันบ่าย":
                    leaveHours = 4.5;
                    break;
                case "ลาทั้งวัน":
                    leaveHours = this.calculateWorkingDays(start, end);
                    break;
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
                    leaveHours = this.calculateNetHours(sStr, eStr);
                    break;
                default:
                    leaveHours = 0;
            }

            // Calculate Quota Return
            let newRemain = parseFloat(leave.remain_quota || 0);
            let newLastRemain = parseFloat(leave.lastRemain || 0);
            const lastMax = parseFloat(leave.lastMax || 0);
            const max = parseFloat(leave.total_quota || 0) - lastMax;

            if (lastMax === 0) {
                newRemain = Math.min(max, newRemain + leaveHours);
            } else {
                if (newRemain >= max) {
                    newLastRemain = Math.min(lastMax, newLastRemain + leaveHours);
                } else {
                    let toRemain = Math.min(max - newRemain, leaveHours);
                    newRemain += toRemain;
                    let remainingHours = leaveHours - toRemain;
                    if (remainingHours > 0) {
                        newLastRemain = Math.min(lastMax, newLastRemain + remainingHours);
                    }
                }
            }

            return {
                newRemain,
                newLastRemain,
                leaveHours,
            };
        },

        findnameApprover(action_by, approver_name) {
            if (!action_by) return "-";

            if (action_by === this.userdata.id) {
                return this.userdata.employeeName;
            }

            if (action_by !== this.userdata.id) {
                return approver_name;
            }

            return action_by;
        },


        //--------------รอพี่สอน--------------------
        // ---- เปิด Dialog อัปโหลดไฟล์ ----
        openFileUpload(item) {
            this.selectedFile = null;
            this.uploadDialog = true;
        },

        // ---- Trigger file input ----
        triggerFileInput() {
            this.$refs.fileInput.click();
        },

        // ---- Handle file selection ----
        handleFileSelect(event) {
            const file = event.target.files[0];
            if (file) {
                // จำกัดให้อัปโหลดได้แค่ 1 ไฟล์
                this.selectedFile = file;
                this.$refs.fileInput.value = "";
            }
        },

        // ---- Handle drag & drop ----
        handleDrop(event) {
            this.isDragging = false;
            const files = event.dataTransfer.files;
            if (files.length > 0) {
                // จำกัดให้อัปโหลดได้แค่ 1 ไฟล์แรกเท่านั้น
                this.selectedFile = files[0];
            }
        },

        // ---- Remove selected file ----
        removeFile() {
            this.selectedFile = null;
            this.$refs.fileInput.value = "";
        },

        // ---- Format file size ----
        formatFileSize(bytes) {
            if (bytes === 0) return "0 Bytes";
            const k = 1024;
            const sizes = ["Bytes", "KB", "MB", "GB"];
            const i = Math.floor(Math.log(bytes) / Math.log(k));
            return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
        },

        // ---- Confirm upload ----
        confirmUpload() {
            if (this.selectedFile) {
                this.uploadDialog = false;
                this.successDialog = true;
            }
        },
    },


    computed: {
        cardList() {
            const stableDATA = this.originalLeaveInfo;

            return this.cards.map((card) => {
                let count;

                if (card.status === 0) {
                    // นับทั้งหมด
                    count = stableDATA.length;
                } else {
                    // นับตามสถานะ
                    count = stableDATA.filter((item) => item.sts === card.status).length;
                }

                return {
                    ...card,
                    value: count,
                };
            });
        },
    },
    mounted() {
        this.getUserData();
        this.getInfoFromView();
    },
};
</script>

<style scoped>
.gap-container {
    display: flex;
    flex-direction: column;
    /* gap: 20px; */
}

.card-company {
    border-radius: 24px;
    background-color: #ffffff;
    border: 1px solid #e8eef5;
    padding: 25px;
    margin-top: 10px;
}

/* --------------- Filter Label --------------- */
.filter-label {
    white-space: nowrap;
    font-size: 14px;
    color: #333;
}

/* --------------- Table Style --------------- */
::v-deep .theme--light.v-data-table>.v-data-table__wrapper>table>thead>tr>th {
    background-color: #f9fafb;
    color: rgba(0, 0, 0, 0.6);
}

::v-deep .theme--light.v-data-table>.v-data-table__wrapper>table>thead>tr:last-child>th {
    border-bottom: none;
}

/* ของคอลัม เวลาที่เริ่ม */
.range-cell {
    display: inline-block;
    text-align: left;
}

/* --------------- สี status --------------- */
/* รูปแบบ */
.status-badge {
    display: inline-block;
    min-width: 70px;
    max-width: 90px;
    min-height: auto;
    padding: auto;
    border-radius: 16px;
    font-weight: bold;
}

.status-wait {
    background: #ffe9b3 !important;
    color: #a67c00 !important;
}

.status-approved {
    background: #d4f8d4 !important;
    color: #1b8a1b !important;
}

.status-reject {
    background: #ffcccc !important;
    color: #b30000 !important;
}

.status-cancel {
    background: #ededed !important;
    color: #777 !important;
}

.status-default {
    background: #eee !important;
    color: #333 !important;
}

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

.text-content {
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
</style>
