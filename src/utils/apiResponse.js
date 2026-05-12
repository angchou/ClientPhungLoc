export const request = async (url, options = {}) => {
  try {
    const res = await fetch(url, options);

    const contentType = res.headers.get("content-type");
    let data = null;

    if (contentType && contentType.includes("application/json")) {
      data = await res.json();
    } else {
      const text = await res.text();
      data = text ? { message: text } : {};
    }

    if (!res.ok) {
      return {
        success: false,
        message: data.message || "Đã có lỗi xảy ra, vui lòng thử lại!",
        errorCode: data.errorCode || "UNKNOWN_ERROR",
        status: res.status,
      };
    }

    return {
      success: true,
      data: data,
      message: data.message || "Thao tác thành công!",
      status: res.status,
    };
  } catch (error) {
    console.error("API Request Error:", error);
    return {
      success: false,
      message: "Không thể kết nối đến máy chủ!",
      errorCode: "NETWORK_ERROR",
      status: 503,
    };
  }
};
