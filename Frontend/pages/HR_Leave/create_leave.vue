<template>
  <v-container>
    <v-row class="mb-1">
      <v-col cols="auto">
        <a @click="routePath()" class="text-16">
          <v-icon>mdi-chevron-left</v-icon>
          เอกสารของฉัน
        </a>
      </v-col>
    </v-row>

    <validation-observer ref="observerInfoCompany" v-slot="{ invalid, handleSubmit }">
      <v-form @submit.prevent="handleSubmit(createLeaveType)">
        <v-card flat class="card-company pa-5">
          <v-row class="pb-2 pl-2 ml-1">
            <v-icon> mdi-hand-heart </v-icon>
            <v-col>
              <p class="text-head">เพิ่มประเภทการลา</p>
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

          <v-row no-gutters class="field_leave px-1 mt-2">
            <v-col md="6" cols="12">
              <v-col class="py-0 pl-0 custom-label">
                ชื่อประเภท <span style="color: red">*</span>
              </v-col>
              <v-col class="py-0 pl-0">
                <validation-provider v-slot="{ errors }" rules="required|thaiOnly">
                  <v-text-field v-model="LeaveType_Data.name_th" :error-messages="errors" dense outlined
                    class="custom-input" placeholder="กรอกชื่อประเภท" />
                </validation-provider>
              </v-col>
            </v-col>

            <v-col md="6" cols="12">
              <v-col class="py-0 pl-0 custom-label">
                ชื่อประเภท (อังกฤษ)
              </v-col>
              <v-col class="py-0 pl-0">
                <validation-provider v-slot="{ errors }" rules="required|englishOnly">
                  <v-text-field v-model="LeaveType_Data.name_en" dense outlined class="custom-input"
                    :error-messages="errors" placeholder="กรอกชื่อประเภท (อังกฤษ)" /></validation-provider>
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
                  <v-textarea v-model="LeaveType_Data.description" :error-messages="errors" dense outlined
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
                  <v-text-field v-model="LeaveType_Data.min_time_leave" :error-messages="errors" dense outlined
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
                  <v-text-field v-model="LeaveType_Data.amount" :error-messages="errors" dense outlined
                    class="custom-input" placeholder="กรอกจำนวนวันลา" />
                </validation-provider>
              </v-col>
            </v-col>
          </v-row>

          <v-row no-gutters class="field_leave px-1 mt-2">
            <v-col md="3" cols="12">
              <v-col class="py-0 pl-0 custom-label mb-1">
                เพศ <span style="color: red">*</span>
              </v-col>

              <v-col class="py-0 pl-0">
                <validation-provider v-slot="{ errors }" rules="required">
                  <v-select v-model="LeaveType_Data.gender" :error-messages="errors" :items="GenderTypeItem" dense
                    outlined class="custom-input" placeholder="" />
                </validation-provider>
              </v-col>
            </v-col>
          </v-row>

          <v-row no-gutters class="field_leave py-1">
            <v-col md="4" cols="12" class="d-flex align-center justify-space-between">
              <span class="custom-label"> ผ่านการทดลองงาน </span>
              <v-switch v-model="LeaveType_Data.probation" color="success" inset hide-details class="custom-switch" />
            </v-col>
          </v-row>

          <v-row class="pb-4 pl-0">
            <v-col>
              <span class="text-head">เงื่อนไข</span>
            </v-col>
          </v-row>

          <v-row no-gutters class="field_leave py-1">
            <v-col md="4" cols="12" class="d-flex align-center justify-space-between">
              <span class="custom-label"> ไม่ได้รับค่าจ้าง </span>
              <v-switch v-model="LeaveType_Data.non_pay" color="success" inset hide-details class="custom-switch" />
            </v-col>
          </v-row>

          <v-row no-gutters class="field_leave py-1">
            <v-col md="4" cols="12" class="d-flex align-center justify-space-between">
              <span class="custom-label"> สะสมข้ามปี </span>
              <v-switch v-model="LeaveType_Data.carry_over" color="success" inset hide-details class="custom-switch" />
            </v-col>
          </v-row>

          <v-row no-gutters class="field_leave py-1">
            <v-col md="3" cols="12">
              <v-col class="py-0 pl-0 custom-label">
                สะสมได้สูงสุด (วัน) <span style="color: red">*</span>
              </v-col>
              <v-col class="py-0 pl-0">
                <validation-provider v-slot="{ errors }" rules="required|numeric">
                  <v-text-field v-model="LeaveType_Data.max_carry" :error-messages="errors" dense outlined
                    class="custom-input" placeholder="กรอกสะสมได้สูงสุด (วัน)" />
                </validation-provider>
              </v-col>
            </v-col>

            <v-col md="3" cols="12">
              <v-col class="py-0 pl-0 custom-label">
                สะสมรวมกับสิทธิการลาได้ไม่เกิน <span style="color: red">*</span>
              </v-col>
              <v-col class="py-0 pl-0">
                <validation-provider v-slot="{ errors }" rules="required|numeric">
                  <v-text-field v-model="LeaveType_Data.carry_over_cap" :error-messages="errors" dense outlined
                    class="custom-input" placeholder="ไม่จำกัด" />
                </validation-provider>
              </v-col>
            </v-col>

            <v-col md="2" cols="12">
              <v-col class="py-0 pl-0 custom-label"> ใช้วันลาสะสมได้ถึง </v-col>
              <v-col class="py-0 pl-0">
                <validation-provider v-slot="{ errors }" rules="required">
                  <v-select v-model="LeaveType_Data.carry_over_expiration_date" :error-messages="errors"
                    :items="carryoverItem" dense outlined class="custom-input" placeholder="" />
                </validation-provider>
              </v-col>
            </v-col>
          </v-row>

          <v-row no-gutters class="field_leave px-1" align="center" justify="space-between">
            <v-col md="4" cols="12" class="d-flex align-center justify-space-between">
              <span class="custom-label mr-4"> นับอายุช่วงทดลองงาน </span>
              <v-switch v-model="LeaveType_Data.count_probation" class="mt-0" color="success" inset hide-details />
            </v-col>

            <v-col md="4" cols="12" class="d-flex justify-end">
              <v-btn outlined color="primary" class="btn-dialog mx-2" @click="routePath()">ยกเลิก</v-btn>
              <v-btn :dark="!invalid" color="primary" class="btn-dialog mx-2" type="submit" :disabled="invalid">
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
      GenderTypeItem: ["ชาย", "หญิง", "ลาได้ทุกเพศ"],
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

      LeaveType_Data: {},
    };
  },
  methods: {
    //------------------------------------------get user data-------------------------------------------------
    getUserData() {
      const user = localStorage.getItem("currentUser");
      if (user) {
        this.userdata = JSON.parse(user);
      } else {
        console.warn("ยังไม่มีข้อมูลผู้ใช้ใน localStorage");
      }
    },

    //------------------------------------------createLeaveType-------------------------------------------------

    routePath() {
      this.$router.push("/HR_Leave/");
    },
    async createLeaveType() {
      try {
        const payload = {
          ...this.LeaveType_Data,
          created_by: this.userdata.id,
        };

        const res = await this.$axios.$post("/leave-type/create", payload);

        if (res.code === 1) {
          await this.$swal({
            icon: "success",
            title: "บันทึกสำเร็จ",
            text: "เพิ่มประเภทการลาเรียบร้อยแล้ว",
            confirmButtonText: "ตกลง",
            scrollbarPadding: false,
            timer: 3000,
            didOpen: (popup) => {
              popup.style.borderRadius = "60px";
            },
          });

          this.LeaveType_Data = {};
          this.$refs.observerInfoCompany.reset();


          this.$router.push("/HR_Leave/");
        } else {
          this.$swal({
            icon: "error",
            title: "เกิดข้อผิดพลาด",
            text: res.message || "ไม่สามารถบันทึกข้อมูลได้",
            confirmButtonText: "ปิด",
          });
        }
      } catch (err) {
        this.$swal({
          icon: "error",
          title: "เกิดข้อผิดพลาด",
          text:
            err.response?.data?.message || "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้",
          confirmButtonText: "ปิด",
        });
      }
    },
  },

  mounted() {
    this.getUserData();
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
  padding: auto;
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
  font-weight: 400;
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
  width: 80px;
  height: 40px !important;
}
</style>