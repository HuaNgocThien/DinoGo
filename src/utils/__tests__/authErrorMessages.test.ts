import { getAuthErrorMessage } from "../authErrorMessages";

describe("getAuthErrorMessage", () => {
  it("maps known Firebase Auth error codes to Vietnamese messages", () => {
    expect(getAuthErrorMessage({ code: "auth/invalid-credential" })).toBe(
      "Email hoặc mật khẩu không chính xác.",
    );
    expect(getAuthErrorMessage({ code: "auth/email-already-in-use" })).toBe(
      "Email này đã được đăng ký tài khoản.",
    );
    expect(getAuthErrorMessage({ code: "auth/network-request-failed" })).toBe(
      "Không có kết nối mạng. Vui lòng kiểm tra internet và thử lại.",
    );
    expect(getAuthErrorMessage({ code: "auth/too-many-requests" })).toBe(
      "Bạn đã thao tác quá nhiều lần. Vui lòng thử lại sau ít phút.",
    );
  });

  it("returns fallback message for unknown Firebase Auth error codes", () => {
    expect(getAuthErrorMessage({ code: "auth/unknown-code" })).toBe(
      "Đã có lỗi xảy ra trong quá trình xác thực. Vui lòng thử lại.",
    );
  });

  it("preserves custom domain Error messages", () => {
    const error = new Error("Không tìm thấy dữ liệu hồ sơ người dùng.");
    expect(getAuthErrorMessage(error)).toBe(
      "Không tìm thấy dữ liệu hồ sơ người dùng.",
    );
  });

  it("returns fallback message for empty or non-Error unknown values", () => {
    expect(getAuthErrorMessage(new Error("   "))).toBe(
      "Đã có lỗi xảy ra trong quá trình xác thực. Vui lòng thử lại.",
    );
    expect(getAuthErrorMessage(null)).toBe(
      "Đã có lỗi xảy ra trong quá trình xác thực. Vui lòng thử lại.",
    );
    expect(getAuthErrorMessage(undefined)).toBe(
      "Đã có lỗi xảy ra trong quá trình xác thực. Vui lòng thử lại.",
    );
    expect(getAuthErrorMessage("raw string")).toBe(
      "Đã có lỗi xảy ra trong quá trình xác thực. Vui lòng thử lại.",
    );
  });
});
