const FIREBASE_AUTH_ERROR_MAP: Record<string, string> = {
  "auth/invalid-credential": "Email hoặc mật khẩu không chính xác.",
  "auth/user-not-found": "Email hoặc mật khẩu không chính xác.",
  "auth/wrong-password": "Email hoặc mật khẩu không chính xác.",
  "auth/invalid-email": "Địa chỉ email không đúng định dạng.",
  "auth/email-already-in-use": "Email này đã được đăng ký tài khoản.",
  "auth/weak-password": "Mật khẩu quá yếu. Vui lòng chọn mật khẩu mạnh hơn.",
  "auth/too-many-requests":
    "Bạn đã thao tác quá nhiều lần. Vui lòng thử lại sau ít phút.",
  "auth/network-request-failed":
    "Không có kết nối mạng. Vui lòng kiểm tra internet và thử lại.",
  "auth/user-disabled": "Tài khoản này đã bị vô hiệu hóa.",
  "auth/operation-not-allowed":
    "Phương thức đăng nhập này hiện chưa được kích hoạt.",
};

const DEFAULT_AUTH_ERROR_MESSAGE =
  "Đã có lỗi xảy ra trong quá trình xác thực. Vui lòng thử lại.";

function extractFirebaseErrorCode(error: unknown): string | null {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof (error as { code: unknown }).code === "string"
  ) {
    return (error as { code: string }).code;
  }
  return null;
}

export function getAuthErrorMessage(error: unknown): string {
  const code = extractFirebaseErrorCode(error);
  if (code) {
    if (code in FIREBASE_AUTH_ERROR_MAP) {
      return FIREBASE_AUTH_ERROR_MAP[code];
    }
    return DEFAULT_AUTH_ERROR_MESSAGE;
  }

  if (error instanceof Error && error.message.trim().length > 0) {
    return error.message;
  }

  return DEFAULT_AUTH_ERROR_MESSAGE;
}
