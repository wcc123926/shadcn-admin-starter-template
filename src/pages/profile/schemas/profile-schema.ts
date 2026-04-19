import { z } from "zod";

export const profileSchema = z.object({
  name: z
    .string()
    .min(1, "姓名不能为空")
    .max(50, "姓名长度不能超过50个字符"),
  email: z
    .string()
    .min(1, "邮箱不能为空")
    .email("请输入有效的邮箱地址"),
  phone: z
    .string()
    .regex(/^1[3-9]\d{9}$/, "请输入有效的手机号码")
    .optional()
    .or(z.literal("")),
  bio: z
    .string()
    .max(200, "个人简介长度不能超过200个字符")
    .optional(),
});

export type ProfileFormData = z.infer<typeof profileSchema>;
