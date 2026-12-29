import { zodResolver } from "@hookform/resolvers/zod";
import {
  loginSchema,
  registerSchema,
  updateProfileSchema,
} from "../authSchema";

describe("authSchema & zodResolver compatibility", () => {
  it("creates a valid zodResolver for loginSchema", () => {
    const resolver = zodResolver(loginSchema);
    expect(typeof resolver).toBe("function");
  });

  it("validates login credentials", () => {
    const valid = loginSchema.safeParse({
      email: "user@dinogo.vn",
      password: "password123",
    });
    expect(valid.success).toBe(true);

    const invalid = loginSchema.safeParse({
      email: "not-an-email",
      password: "123",
    });
    expect(invalid.success).toBe(false);
  });

  it("rejects mismatched confirmPassword in registerSchema", () => {
    const result = registerSchema.safeParse({
      fullName: "Nguyen Van A",
      email: "user@dinogo.vn",
      phone: "0901234567",
      password: "password123",
      confirmPassword: "password456",
    });
    expect(result.success).toBe(false);
  });

  it("validates updateProfileSchema for fullName and phone", () => {
    const valid = updateProfileSchema.safeParse({
      fullName: "Nguyễn Văn A",
      phone: "0901234567",
    });
    expect(valid.success).toBe(true);

    const shortName = updateProfileSchema.safeParse({
      fullName: "A",
      phone: "0901234567",
    });
    expect(shortName.success).toBe(false);

    const invalidPhone = updateProfileSchema.safeParse({
      fullName: "Nguyễn Văn A",
      phone: "12345",
    });
    expect(invalidPhone.success).toBe(false);
  });
});
