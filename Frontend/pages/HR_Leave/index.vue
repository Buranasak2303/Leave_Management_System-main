<template>
  <v-container class="gap-container">
    <v-card class="card-company pa-6" flat>
      <v-row class="pl-3 pr-2">
        <v-col cols="12" sm="6" md="4">
          <v-text-field v-model="searchLeaveType" placeholder="ค้นหา" append-icon="mdi-magnify" outlined dense
            @keyup.enter="handleSearch" />
        </v-col>

        <v-col cols="12" sm="6" md="auto">
          <v-btn outlined color="primary" class="btn-pri" block @click="handleSearch">ค้นหา</v-btn>
        </v-col>
      </v-row>

      <v-row class="align-center mb-3 pr-2 mt-n2">
        <v-col cols="12" sm="auto" md="auto">
          <div class="text-head-G">รายการประเภทการลา</div>
        </v-col>

        <v-spacer></v-spacer>

        <v-col cols="auto">
          <v-btn dark color="primary" class="btn-search" @click="createLeave"><v-icon small
              class="mr-2">mdi-plus-circle</v-icon>เพิ่มประเภทการลา</v-btn>
        </v-col>
      </v-row>

      <v-col>
        <v-card>
          <v-data-table :headers="headers" :items="leaveData" :item-class="getRowClass">
            <template v-slot:item.ActionColumn="{ item }">
              <div class="action-box">
                <div class="action-box" @click="handleEdit(item)">
                  <v-icon class="icon_fourth_column mr-1" size="25">mdi-pencil</v-icon>
                  <span class="action-text mr-1">แก้ไข</span>
                </div>

                <div class="action-box" @click="handleShow(item)">
                  <v-icon :class="isActive(item) ? 'icon_show' : 'icon_show_inactive'">
                    {{ isActive(item) ? "mdi-check-circle" : "mdi-close-circle" }}
                  </v-icon>
                  <span class="action-text">
                    {{ isActive(item) ? "กำลังใช้งาน" : "เปิดใช้งาน" }}
                  </span>
                </div>
              </div>
            </template>
          </v-data-table>
        </v-card>
      </v-col>
    </v-card>
  </v-container>
</template>

<script>
export default {
  name: "companyPage",
  data() {
    return {
      headers: [
        {
          text: "ลำดับ",
          value: "id",
          align: "left",
          sortable: false,
          filterable: false,
          width: 60,
        },
        {
          text: "ประเภทการลา",
          value: "name_th",
          align: "left",
          sortable: false,
          width: 200,
        },
        {
          text: "รายละเอียด",
          value: "description",
          align: "left",
          sortable: false,
          filterable: false,
          width: 450,
        },
        {
          text: "จัดการ",
          value: "ActionColumn",
          align: "left",
          sortable: false,
          filterable: false,
          width: 240,
        },
      ],
      originalData: [],
      leaveData: [],
      searchLeaveType: "",
    };
  },
  methods: {
    createLeave() {
      this.$router.push("/HR_Leave/create_leave/");
    },

    async getLeaveTypes() {
      try {
        const datatype_all = await this.$axios.$post(
          "/leave-type/getLeaveTypes"
        );

        if (datatype_all.code == 1) {
          // เก็บ array [] ของข้อมูล
          this.originalData = datatype_all.result;
          this.leaveData = datatype_all.result;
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

    // ---------------------------------- data table ----------------------------------

    async handleShow(item) {
      const Text = this.isActive(item) ? "ปิดการใช้งาน" : "เปิดใช้งาน";

      const show = await this.$swal({
        title: `คุณต้องการ${Text}ประเภทการลานี้หรือไม่?`,
        text: `การ${Text}ประเภทการลานี้อาจจะส่งผลต่อการใช้งานของพนักงาน`,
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

      if (!show.isConfirmed) return;

      try {
        const data_ = {
          id: item.id,
          is_deleted: this.isActive(item) ? 1 : 0,
        };

        const res = await this.$axios.$post("/leave-type/showLeaveType", data_);

        if (res.code === 1) {
          this.$swal({
            title: "สำเร็จ",
            text: `${Text}การลานี้`,
            icon: "success",
            timer: 2000,
            scrollbarPadding: false,
            didOpen: (popup) => {
              popup.style.borderRadius = "35px";
            },
          });
        }
        this.getLeaveTypes();
      } catch (err) {
        this.$swal({
          icon: "error",
          title: "เกิดข้อผิดพลาด",
          text: err.message,
          confirmButtonText: "ปิด",
          scrollbarPadding: false,
        });
      }
    },

    getRowClass(item) {
      // ไว้แก้ปรับสีคอลัมเวลาปิดใช้งาน
      return this.isActive(item) ? "" : "disabled-row";
    },

    handleSearch() {
      // ถ้าไม่มีค่าให้แสดงทั้งหมด
      if (!this.searchLeaveType || this.searchLeaveType.trim() === "") {
        this.leaveData = this.originalData;
        return;
      }
      // แต่ถ้ามีค่าให้แสดงตามค่าที่กรอก
      const keyword = this.searchLeaveType.trim().toLowerCase();

      this.leaveData = this.originalData.filter(item =>
        item.name_th?.toLowerCase().includes(keyword)
      );
    },

    handleEdit(item) {
      this.$router.push({
        path: "/HR_Leave/edit_leave/",
        query: {
          id: item.id,
        },
      });
    },

    isActive(item) {
      return item.is_deleted === 0
    },
  },


  mounted() {
    this.getLeaveTypes();
  },

};
</script>

<style scoped>
.gap-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.card-company {
  border-radius: 24px;
  background-color: #ffffff;
  border: 1px solid #e8eef5;
}

.btn-pri {
  border-radius: 10px;
  height: 40px !important;
  width: 100px !important;
}

.btn-search {
  border-radius: 10px;
  height: 40px !important;
}

.text-head-G {
  font-size: 18px;
  align-items: center;
  font-weight: 850;
  color: #424242;
  padding: 10px;
}

.action-box {
  display: flex;
  flex-direction: row;
  align-items: center;
  cursor: pointer;
  gap: 4px;
}

.action-text {
  margin-top: 6px;
  font-size: 14px;
  color: #555;
}

/* --------------------------- data table --------------------------- */
::v-deep .v-data-table th {
  background-color: #eeeeee !important;
}

::v-deep .v-data-table td {
  background: #ffffff;
  padding-top: 16px !important;
  padding-bottom: 16px !important;
  height: 90px !important;
}

/* --------------------------- ปรับสี icon เวลาแก้ไข --------------------------- */
.icon_show_inactive {
  color: #cf6868 !important;
  border-radius: 8px;
  box-shadow: 0px 0px 2px 2px rgba(147, 152, 156, 0.35);
  padding: 3px;
}

.icon_fourth_column {
  color: #1f66bd !important;
  border-radius: 8px;
  box-shadow: 0px 0px 2px 2px rgba(147, 152, 156, 0.35);
  padding: 3px;
}

.icon_show {
  color: #31aa86 !important;
  border-radius: 8px;
  box-shadow: 0px 0px 2px 2px rgba(147, 152, 156, 0.35);
  padding: 3px;
}

/* --------------------------- ปรับสีคอลัมเวลาปิดใช้งาน --------------------------- */
::v-deep .disabled-row td {
  color: #9e9e9e !important;
  opacity: 0.65;
}

/* ยกเว้นคอลัมน์สุดท้าย ให้เป็นสีปกติ */
::v-deep .disabled-row td:last-child {
  color: inherit !important;
  opacity: 1 !important;
}
</style>
