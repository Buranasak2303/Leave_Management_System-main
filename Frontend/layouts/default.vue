<template>
  <v-app dark>
    <v-navigation-drawer v-model="drawer" :mini-variant="miniVariant" fixed width="auto" app
      style="border-radius: 0px 35px 0px 0px; width: auto" class="list">
      <div class="drawer-toggle-container">
        <v-btn icon @click="drawer = !drawer">
          <v-icon color="#0863B6"> mdi-menu </v-icon>
        </v-btn>
      </div>
      <v-row no-gutters justify="center">
        <img src="../assets/img/logoTimestamp.png" class="my-6 mx-3" max-width="230" height="100"
          style="object-fit: contain" />
      </v-row>
      <v-list dense>
        <v-subheader class="custom-subheader"> พนักงาน </v-subheader>
        <v-divider class="py-2 mx-2" />

        <v-list-item v-for="(item, index) in menuEmp" :key="'emp-' + index" :to="item.to" router class="py-1">
          <v-list-item-icon>
            <v-icon>{{ item.icon }}</v-icon>
          </v-list-item-icon>
          <v-list-item-content>
            <v-list-item-title style="font-size: 1rem; color: #636363; padding: 4px 0">
              {{ item.title }}
            </v-list-item-title>
          </v-list-item-content>
        </v-list-item>

        <template v-if="menuHead.length > 0">
          <v-divider class="my-2 mx-2" />
          <v-subheader class="custom-subheader"> หัวหน้า </v-subheader>
          <v-list-item v-for="(item, index) in menuHead" :key="'head-' + index" :to="item.to" router class="py-1">
            <v-list-item-icon>
              <v-icon>{{ item.icon }}</v-icon>
            </v-list-item-icon>
            <v-list-item-content>
              <v-list-item-title style="font-size: 1rem; color: #636363; padding: 4px 0">
                {{ item.title }}
              </v-list-item-title>
            </v-list-item-content>
          </v-list-item>
        </template>

        <template v-if="menuHR.length > 0">
          <v-divider class="my-2 mx-2" />
          <v-subheader class="custom-subheader"> HR </v-subheader>
          <v-list-item v-for="(item, index) in menuHR" :key="'hr-' + index" :to="item.to" router class="py-1">
            <v-list-item-icon>
              <v-icon>{{ item.icon }}</v-icon>
            </v-list-item-icon>
            <v-list-item-content>
              <v-list-item-title style="font-size: 1rem; color: #636363; padding: 4px 0">
                {{ item.title }}
              </v-list-item-title>
            </v-list-item-content>
          </v-list-item>
        </template>
      </v-list>
    </v-navigation-drawer>

    <v-app-bar app color="#0863B6" :clipped-left="clipped" fixed dark height="80">
      <v-app-bar-nav-icon color="#E6E6E6" @click.stop="drawer = !drawer" />
      <v-toolbar-title>{{ titleName }}</v-toolbar-title>
      <v-spacer />

      <v-menu offset-y>
        <template #activator="{ on, attrs }">
          <v-btn v-bind="attrs" class="profile-button" elevation="0" height="100%" v-on="on">
            <v-avatar size="40">
              <v-img :src="loginData.profile || defaultAvatar" />
            </v-avatar>

            <div v-if="$vuetify.breakpoint.mdAndUp" class="profile-text">
              <div class="name">
                {{ loginData.fullname }}
              </div>
              <div class="position">
                {{ loginData.position }}
              </div>
            </div>

            <v-icon color="#0863B6"> mdi-chevron-down </v-icon>
          </v-btn>
        </template>

        <v-list>
          <v-list-item @click="logout">
            <v-list-item-icon>
              <v-icon color="#D1392B"> mdi-logout </v-icon>
            </v-list-item-icon>
            <v-list-item-title style="color: #d1392b">
              ออกจากระบบ
            </v-list-item-title>
          </v-list-item>
        </v-list>
      </v-menu>
    </v-app-bar>
    <!-- Content -->
    <v-main class="container">
      <v-container>
        <Nuxt />
      </v-container>
    </v-main>
  </v-app>
</template>

<script>
export default {
  name: "DefaultLayout",
  data() {
    return {
      user: {},
      clipped: true,
      drawer: false,
      miniVariant: false,
      titleName: "Registration Authority",
      defaultAvatar: "https://cdn.vuetifyjs.com/images/john.jpg",
      items_hr: [
        // { icon: 'mdi-domain', title: 'จัดการบริษัท', to: '/managecompany', roles: ['HR'] },
        { icon: "mdi-domain", title: "ระบบลา", to: "/Leave", roles: ["EMP"] },
        {
          icon: "mdi-domain",
          title: "ข้อมูลการลา",
          to: "/Leave_infomation",
          roles: ["EMP"],
        },
        {
          icon: "mdi-domain",
          title: "อนุมัติ",
          to: "/Approve",
          roles: ["HEAD"],
        },
        {
          icon: "mdi-domain",
          title: "จัดการประเภทการลา",
          to: "/HR_Leave",
          roles: ["HR"],
        },
        {
          icon: "mdi-domain",
          title: "รายการลาทั้งหมด",
          to: "/HR_Leave_All",
          roles: ["HR"],
        },
        {
          icon: "mdi-domain",
          title: "จัดการสิทธิ์การลา",
          to: "/HR_Manage_leave",
          roles: ["HR"],
        },
        {
          icon: "mdi-domain",
          title: "ลาแทนบุคคลอื่น",
          to: "/HR_Leave_another",
          roles: ["HR"],
        },
        // { icon: 'mdi-domain', title: 'leave_test', to: '/leave_test', roles: ['HR'] }
      ],
    };
  },
  computed: {
    menuEmp() {
      if (!this.user || !this.user.orgChartName) return [];
      return this.items_hr.filter(
        (item) => item.roles && item.roles.includes("EMP")
      );
    },

    menuHead() {
      if (!this.user || !this.user.orgChartName) return [];
      const orgName = this.user.orgChartName;

      // ไม่แน่ใจชื่อตำแหน่งหัวหน้า
      const isHead =
        orgName.includes("หัวหน้า") ||
        orgName.includes("ผู้จัดการ") ||
        orgName.includes("ผู้อำนวยการ") ||
        orgName.includes("HEAD") ||
        // ไม่แน่ใจ HR เห็นของ หัวหน้าไหม
        orgName.includes("HR");


      if (!isHead) return [];

      return this.items_hr.filter(
        (item) => item.roles && item.roles.includes("HEAD")
      );
    },

    menuHR() {
      if (!this.user || !this.user.orgChartName) return [];
      const orgName = this.user.orgChartName;

      // กรองเฉพาะสิทธิ HR
      if (orgName !== "HR") return [];

      return this.items_hr.filter(
        (item) => item.roles && item.roles.includes("HR")
      );
    },

    loginData() {
      return {
        fullname: this.user.employeeName || "ไม่ระบุชื่อ",
        position: this.user.orgChartName || "ไม่มีตำแหน่ง",
        profile: "",
      };
    },
  },
  methods: {
    logout() {
      localStorage.removeItem("currentUser");
      this.$router.push("/Login");
    },
    getUserData() {
      const user = localStorage.getItem("currentUser");
      if (user) {
        this.user = JSON.parse(user);
        console.log("User loaded:", this.user);
      } else {
        console.warn("No user data found in localStorage");
      }
    },
  },
  mounted() {
    this.getUserData();
  },
};
</script>

<style scoped>
.custom-color {
  color: #d1392b;
}

::v-deep .v-toolbar__content,
.v-toolbar__extension {
  padding: 12px 16px !important;
}

.custom-image {
  max-width: 230px;
  max-height: 94px;

  object-fit: contain;
}

::v-deep .v-list-group__header .v-list-item {
  padding: 0 !important;
}

.list {
  background-color: #fff;
}

::v-deep .v-list {
  padding: 0;
}

.container {
  max-width: 100%;
  background-color: #f6fafd;
}

.profile-button {
  display: flex;
  align-items: center;
  min-width: 220px;
  padding: 6px 12px;
  background: linear-gradient(90deg,
      rgba(252, 252, 252, 0.9) 0%,
      rgba(255, 255, 255, 0.9) 100%);
  border: 1px solid #fff;
  border-radius: 16px;

  gap: 10px;
}

.profile-text {
  display: flex;
  flex-direction: column;
  margin: 0 12px;
  color: #121417;
  text-align: left;
}

.name {
  font-size: 14px;
  font-weight: 700;
}

.position {
  color: #666;
  font-size: 13px;
  font-weight: 400;
}

.drawer-toggle-container {
  display: flex;
  justify-content: flex-end;
  padding: 8px 12px 0;
}

.custom-subheader {
  color: #636363;
  font-size: 1rem;
}
</style>
