<template>
  <v-row>
    <v-col md="6" cols="12" class="d-flex justify-center align-center login-image-col">
      <img :src="require('~/assets/img/img_login.png')" style="
          max-width: 100%;
          height: auto;
          border-radius: 1rem 0 0 1rem;
          padding: 24px;
        " contain />
    </v-col>
    <v-col md="6" cols="12" class="d-flex justify-center align-center">
      <v-card flat>
        <v-row no-gutters>
          <v-col cols="auto">
            <p class="text-head">ยินดีต้อนรับ!</p>
          </v-col>
        </v-row>
        <v-row no-gutters>
          <v-col cols="auto">
            <p class="text-sub">ระบบลงทะเบียนโครงสร้างธุรกิจ</p>
          </v-col>
        </v-row>
        <v-row no-gutters>
          <v-col cols="auto">
            <p class="text-sub2">เข้าสู่ระบบบัญชีของคุณ</p>
          </v-col>
        </v-row>
        <ValidationObserver v-slot="{ invalid, handleSubmit }">
          <form @submit.prevent="handleSubmit(login)">
            <div class="display-1 mt-6">
              <p class="text-1">ชื่อผู้ใช้งาน<span class="text-red">*</span></p>
              <ValidationProvider name="CitizenId" rules="required" v-slot="{ errors }">
                <v-text-field v-model="form.username" :error-messages="errors" placeholder="Username" type="text"
                  outlined dense color="primary"></v-text-field>
              </ValidationProvider>
            </div>
            <div class="display-1">
              <p class="text-1">รหัสผ่าน<span class="text-red">*</span></p>
              <ValidationProvider name="TelPhone" rules="required" v-slot="{ errors }">
                <v-text-field v-model="form.password" :append-icon="show1 ? 'mdi-eye' : 'mdi-eye-off'"
                  :error-messages="errors" placeholder="Password" :type="show1 ? 'text' : 'password'" outlined dense
                  color="primary" @click:append="show1 = !show1"></v-text-field>
              </ValidationProvider>
            </div>
            <div class="display-button mt-5">
              <v-btn color="primary" class="rad-12 py-4 white--text font-weight-bold" block type="submit" rounded
                :dark="!invalid" :disabled="invalid">
                เข้าสู่ระบบ
              </v-btn>
            </div>
          </form>
        </ValidationObserver>
      </v-card>
    </v-col>
  </v-row>
</template>

<script>
export default {
  name: "loginPage",
  layout: "empty",
  data() {
    return {
      form: {
        username: "",
        password: "",
      },
      profile_img: "",
      show1: false,
    };
  },
  methods: {
    async login() {
      try {
        this.$Notiflix.loadingWithWord("กำลังเข้าสู่ระบบ...");
        // ได้ obj {} ของข้อมูลแต่ละ row

        const response = await this.$axios.$post("/login", this.form);

        if (response.code === 1) {
          // this.leave_detail = ;
          this.$Notiflix.remove();
          // console.log(response.result);

          localStorage.setItem("currentUser", JSON.stringify(response.result));
          this.$router.push("/Leave/");
        } else {
          this.$Notiflix.remove();
          this.$swal({
            icon: "error",
            title: "login failed",
            text: response.message,
            confirmButtonText: "ปิด",
          });
        }
      } catch (error) {
        this.$Notiflix.remove();
        this.$swal({
          icon: "error",
          title: "เกิดข้อผิดพลาด",
          text: error.message,
          confirmButtonText: "ปิด",
        });
      } finally {
        this.$Notiflix.remove();
      }
    },
    // async dialogLeave() {
    //   try {
    //     // ได้ obj {} ของข้อมูลแต่ละ row
    //     const response = await this.$axios.$post("/Leave-type/dialogLeave");

    //     if (response?.result) {
    //     this.leave_detail = response.result;
    //     console.log(this.leave_detail)

    //     // แยกเก็บแต่ละ field
    //     // this.id_leave = data.map(item => item.id);
    //     // this.name_th = data.map(item => item.name_th);
    //     // this.name_en = data.map(item => item.name_en);

    //     // console.log('id_leave:', this.id_leave);
    //     // console.log('name_th:', this.name_th);
    //     // console.log('name_en:', this.name_en);
    //   }

    //   } catch (error) {
    //     this.$swal({
    //       icon: "error",
    //       title: "เกิดข้อผิดพลาด",
    //       text: error.message,
    //       confirmButtonText: "ปิด",
    //     });
    //   }
    // },
  },
};
</script>

<style scoped>
/* >>>.v-text-field.v-text-field--enclosed .v-text-field__details {
  padding-top: 2px;
  margin-bottom: 2px;
}
>>>.v-input input  {
  line-height: 10px !important;
} */
@media (max-width: 960px) {
  .login-image-col {
    background-color: transparent !important;
    padding: 36px;
  }
}

.login-image-col {
  background-color: #e5efff;
}

.text-head {
  color: #333333;
  font-weight: 700;
  font-style: Bold;
  font-size: 40px;
}

.text-sub {
  color: #333333;
  font-weight: 700;
  font-style: Bold;
  font-size: 32px;
}

.text-sub2 {
  color: #989898;
  font-weight: 400;
  font-size: 24px;
}

.text-1 {
  font-weight: 400;
  font-size: 14px;
  color: #333333;
}

.text-red {
  color: #ff5656;
}
</style>
