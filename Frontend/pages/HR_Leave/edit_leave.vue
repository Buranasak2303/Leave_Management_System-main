<template>
  <v-container>
    <v-row class="mb-3">
      <v-col cols="auto">
        <a @click="handleCancel()" class="text-16">
          <v-icon>mdi-chevron-left</v-icon>
          เอกสารของฉัน
        </a>
      </v-col>
    </v-row>

    <validation-observer ref="observerInfoCompany" v-slot="{ invalid, handleSubmit }">
      <v-form @submit.prevent="handleSubmit(handleUpdate)">
        <v-card flat class="card-company pa-5">
          <v-row class="pb-2 pl-2 ml-1">
            <v-icon> mdi-hand-heart </v-icon>
            <v-col>
              <p class="text-head">แก้ไขประเภทการลา</p>
            </v-col>
          </v-row>

          <v-sheet class="top-sheet my-5" rounded="xl">
            <v-row class="px-1">
              <v-col>
                <v-icon>mdi-clock-edit</v-icon>
                <span class="text-16">การลา</span>
              </v-col>
            </v-row>
          </v-sheet>

          <v-row no-gutters class="field_leave px-1 mt-6">
            <v-col md="6" cols="12">
              <v-col class="py-0 pl-0 custom-label">
                ชื่อประเภท <span style="color: red">*</span>
              </v-col>
              <v-col class="py-0 pl-0">
                <validation-provider v-slot="{ errors }" rules="required|thaiOnly">
                  <v-text-field v-model="leaveData.name_th" :error-messages="errors" dense outlined class="custom-input"
                    placeholder="กรอกชื่อประเภท" />
                </validation-provider>
              </v-col>
            </v-col>

            <v-col md="6" cols="12">
              <v-col class="py-0 pl-0 custom-label">
                ชื่อประเภท (อังกฤษ)
              </v-col>
              <v-col class="py-0 pl-0">
                <validation-provider v-slot="{ errors }" rules="required|englishOnly">
                  <v-text-field v-model="leaveData.name_en" dense outlined class="custom-input" :error-messages="errors"
                    placeholder="กรอกชื่อประเภท (อังกฤษ)" /></validation-provider>
              </v-col>
            </v-col>
          </v-row>

          <v-row no-gutters class="px-1 mt-2">
            <v-col md="12" cols="12">
              <v-col class="py-0 pl-0 custom-label">
                รายละเอียด <span style="color: red">*</span>
              </v-col>
              <v-col class="py-0 pl-0">
                <validation-provider v-slot="{ errors }" rules="required">
                  <v-textarea v-model="leaveData.description" :error-messages="errors" dense outlined
                    class="custom-input" placeholder="กรอกเหตุผลการลา"></v-textarea>
                </validation-provider>
              </v-col>
            </v-col>
          </v-row>

          <v-row class="py-0 pl-0 mt-0">
            <v-col>
              <span class="text-head">การขอลา</span>
            </v-col>
          </v-row>

          <v-row no-gutters class="field_leave px-1 mt-2">
            <v-col md="3" cols="12">
              <v-col class="py-0 pl-0 custom-label">
                นาทีขั้นต่ำในการลา <span style="color: red">*</span>
              </v-col>
              <v-col class="py-0 pl-0">
                <validation-provider v-slot="{ errors }" rules="required|numeric">
                  <v-text-field v-model="leaveData.min_time_leave" :error-messages="errors" dense outlined
                    class="custom-input" placeholder="กรอกนาทีขั้นต่ำในการลา (นาที)" />
                </validation-provider>
              </v-col>
            </v-col>

            <v-col md="3" cols="12">
              <v-col class="py-0 pl-0 custom-label">
                จำนวนวันลา <span style="color: red">*</span>
              </v-col>
              <v-col class="py-0 pl-0">
                <validation-provider v-slot="{ errors }" rules="required|numeric">
                  <v-text-field v-model="leaveData.amount" :error-messages="errors" dense outlined class="custom-input"
                    placeholder="กรอกจำกัดจำนวนเอกสารต่อวัน" />
                </validation-provider>
              </v-col>
            </v-col>
          </v-row>

          <v-row no-gutters class="field_leave px-1 mt-2">
            <v-col md="3" cols="12">
              <v-col class="py-0 pl-0 custom-label">
                เพศ <span style="color: red">*</span>
              </v-col>

              <v-col class="py-0 pl-0">
                <validation-provider v-slot="{ errors }" rules="required">
                  <v-select v-model="leaveData.gender" :error-messages="errors" :items="GenderTypeItem" dense outlined
                    class="custom-input" />
                </validation-provider>
              </v-col>
            </v-col>
          </v-row>

          <v-row no-gutters class="field_leave px-1 py-1">
            <v-col md="4" cols="12" class="d-flex align-center justify-space-between">
              <span class="custom-label"> ผ่านการทดลองงาน </span>
              <v-switch v-model="leaveData.probation" color="success" inset hide-details class="custom-switch" />
            </v-col>
          </v-row>

          <v-row class="pb-4 pl-0">
            <v-col>
              <span class="text-head">เงื่อนไข</span>
            </v-col>
          </v-row>

          <v-row no-gutters class="field_leave px-1 py-1">
            <v-col md="4" cols="12" class="d-flex align-center justify-space-between">
              <span class="custom-label"> ไม่ได้รับค่าจ้าง </span>
              <v-switch v-model="leaveData.non_pay" color="success" inset hide-details class="custom-switch" />
            </v-col>
          </v-row>

          <v-row no-gutters class="field_leave px-1 py-1">
            <v-col md="4" cols="12" class="d-flex align-center justify-space-between">
              <span class="custom-label"> สะสมข้ามปี </span>
              <v-switch v-model="leaveData.carry_over" color="success" inset hide-details class="custom-switch" />
            </v-col>
          </v-row>

          <v-row no-gutters class="field_leave px-1 mt-2">
            <v-col md="3" cols="12">
              <v-col class="py-0 pl-0 custom-label">
                สะสมได้สูงสุด (วัน) <span style="color: red">*</span>
              </v-col>
              <v-col class="py-0 pl-0">
                <validation-provider v-slot="{ errors }" rules="required">
                  <v-text-field v-model="leaveData.max_carry" :error-messages="errors" dense outlined
                    class="custom-input" placeholder="12" />
                </validation-provider>
              </v-col>
            </v-col>

            <v-col md="3" cols="12">
              <v-col class="py-0 pl-0 custom-label">
                สะสมรวมกับสิทธิการลาได้ไม่เกิน <span style="color: red">*</span>
              </v-col>
              <v-col class="py-0 pl-0">
                <validation-provider v-slot="{ errors }" rules="required">
                  <v-text-field v-model="leaveData.carry_over_cap" :error-messages="errors" dense outlined
                    class="custom-input" placeholder="24" />
                </validation-provider>
              </v-col>
            </v-col>

            <v-col md="3" cols="12">
              <v-col class="py-0 pl-0 custom-label"> ใช้วันลาสะสมได้ถึง </v-col>
              <v-col class="py-0 pl-0">
                <validation-provider v-slot="{ errors }" rules="required">
                  <v-select v-model="leaveData.carry_over_expiration_date" :error-messages="errors"
                    :items="carryoverItem" dense outlined class="custom-input" />
                </validation-provider>
              </v-col>
            </v-col>
          </v-row>

          <v-row no-gutters class="field_leave px-1 py-1">
            <v-col md="4" cols="12" class="d-flex align-center justify-space-between">
              <span class="custom-label"> นับอายุช่วงทดลองงาน </span>
              <v-switch v-model="leaveData.count_probation" class="mt-0 custom-switch" color="success" inset
                hide-details />
            </v-col>
          </v-row>

          <v-row class="mt-12" no-gutters align="center" justify="end">
            <v-col md="4" cols="12" class="d-flex justify-end">
              <v-btn outlined color="primary" class="btn-dialog mr-3" @click="handleCancel()">
                <v-icon small left color="primary">mdi-close</v-icon>
                ยกเลิก
              </v-btn>
              <v-btn color="primary" class="btn-dialog mr-4" type="submit" :disabled="invalid">
                <v-icon small left>mdi-check</v-icon>
                ยืนยัน
              </v-btn>
            </v-col>
          </v-row>
        </v-card>
      </v-form>
    </validation-observer>
  </v-container>
</template>

<script>
export default {
  data() {
    return {
      leaveData: {},
      originalData: {},

      Trial: false,
      TrialDate: false,
      noPay: false,
      carryOver: false,
      GenderTypeSelect: "ลาได้ทุกเพศ",
      GenderTypeItem: ["ชาย", "หญิง", "ลาได้ทุกเพศ"],
      carryoverSelect: "ไม่มีวันหมดอายุ",
      carryoverItem: [
        "ไม่มีวันหมดอายุ",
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
    };
  },
  methods: {
    // ----------------------------------------------------------------------------get user data------------------------------------------------------------
    getUserData() {
      const user = localStorage.getItem("currentUser");
      if (user) {
        this.userdata = JSON.parse(user);
      } else {
        console.warn("ยังไม่มีข้อมูลผู้ใช้ใน localStorage");
      }
    },

    routePath() {
      this.$router.push("/HR_Leave/");
    },

    CheckTest(updateDATA) {
      const changes = {};

      Object.keys(updateDATA).forEach((key) => {
        if (updateDATA[key] !== this.originalData[key]) {
          changes[key] = updateDATA[key];
        }
      });
      return changes;
    },

    async handleCancel() {
      const updateDATA = this.CheckTest(this.leaveData);

      if (Object.keys(updateDATA).length > 0) {
        const sure = await this.$swal({
          icon: "warning",
          title: "ต้องการยกเลิกการแก้ไขหรือไม่?",
          text: "คุณมีการแก้ไขที่ยังไม่ได้บันทึก ต้องการยกเลิกการแก้ไขหรือไม่?",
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
        if (!sure.isConfirmed) {
          return;
        } else {
          this.routePath();
        }
      } else {
        this.routePath();
      }
    },

    async handleUpdate() {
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

      try {
        const changes = this.CheckTest(this.leaveData);

        const form = {
          id: this.leaveData.id,
          updated_by: this.userdata.id,
          ...changes,
        };

        // กันถ้าไม่มีการเปลี่ยนแปลง (เช็คว่าใน object changes มีซัก field ไหม)
        if (Object.keys(changes).length === 0) {
          this.$swal({
            icon: "warning",
            title: "ไม่พบการเปลี่ยนแปลง",
            confirmButtonText: "ปิด",
            scrollbarPadding: false,
            didOpen: (popup) => {
              popup.style.borderRadius = "35px";
            },
          });
          return;
        }

        const res = await this.$axios.$post(
          "/leave-type/updateLeaveType",
          form
        );

        if (res.code === 1) {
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
          this.$router.push("/HR_Leave/");
        }
      } catch (err) {
        this.$swal({
          icon: "error",
          title: "เกิดข้อผิดพลาด",
          text: err.message,
          confirmButtonText: "ปิด",
        });
      }
    },

    async getLeaveTypes(id_) {
      try {
        const datatype_all = await this.$axios.$post(
          "/Leave-type/getLeaveTypes"
        );

        const found = datatype_all.result.find((item) => item.id == id_);

        if (found) {
          this.leaveData = { ...found };
          this.originalData = { ...found };
        }
      } catch (error) {
        this.$swal({
          icon: "error",
          title: "เกิดข้อผิดพลาด",
          text: error.message,
          confirmButtonText: "ปิด",
        });
      }
    },
  },
  
  mounted() {
    this.getUserData();
    const id_ = this.$route.query.id;
    this.getLeaveTypes(id_);
  },
};
</script>

<style scoped>
.top-sheet {
  background-color: #e5efff66;
  padding: 10px;
}

.text-head {
  font-size: 18px;
  font-weight: 700;
  color: #333333;
}

.text-16 {
  color: #333333;
  font-weight: 700;
  font-size: 16px;
}

.card-company {
  border-radius: 24px;
  background-color: #ffffff;
  border: 1px solid #e8eef5;
}

.custom-input {
  font-size: 12px;
  border-radius: 8px;
  margin-top: 5px;
  color: grey;
}

.custom-input .v-field__input,
.custom-input input {
  padding: 16px 14px !important;
}

.custom-label {
  color: #888;
  font-size: 15px;
  font-weight: 500;
}

.custom-switch {
  margin-top: 0 !important;
}

.custom-switch .v-input--selection-controls__input {
  margin: 0 !important;
}

.custom-switch .v-selection-control {
  min-height: auto !important;
}

.btn-dialog {
  border-radius: 10px;
  min-width: 120px;
  height: 40px !important;
  font-weight: 600;
}
</style>