const formatDate = (date) => {
    if (!date || date === "-") return "-";
    const today = new Date(date);

    return today.toLocaleDateString("th-TH", {
        timeZone: "Asia/Bangkok",
        day: "2-digit",
        month: "short",
        year: "numeric",
    });
};

export default ({ app }, inject) => {
    inject("formatDate", formatDate);
};
