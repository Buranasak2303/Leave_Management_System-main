import { Loading } from "notiflix";

// สร้าง Object ชื่อ Notiflix
const Notiflix = {
  // แสดง icon หมุนๆ
  loading() {
    Loading.hourglass();
  },
  // แสดง icon หมุนๆ หร้อม Text ข้างใน
  loadingWithWord(word) {
    Loading.standard(word);
  },
  // แสดง icon หมุนๆ หร้อม Text ข้างใน แต่เป็นแบบที่เราปรับรูปแบบ icon เองได้
  loadingWithWordModifly(word) {
    Loading.standard(word, {
      svgSize: "160px",
      svgColor: "#ff0000",
      messageFontSize: "30px",
    });
  },
  // ลบ icon ตอนใสค่าเวลา
  remove(time) {
    Loading.remove(time);
  },
};

// Plugin (ถ้าจะใช้ inject ต้องมีตัวแปร app ด้วย แม้จะไม่ได้ใช้)
export default ({ app }, inject) => {
  inject("Notiflix", Notiflix);
};

// https://notiflix.github.io/documentation เพิ่มเติมไว้ดูว่า loading ปรับอะไรได้บ้าง
