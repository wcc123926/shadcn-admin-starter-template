import {
  requiredCheckGroup,
  requiredString,
  requiredTrueValue,
} from "@helpers/form-schemas-validators";
import { z } from "zod";

export const normalFormSchema = z.object({
  textInput: requiredString("请输入表单标题"),
  textInputWithDesc: requiredString("请输入附加信息"),
  selectInput: requiredString("请选择分类"),
  radioInput: requiredString("请选择优先级"),
  checkgroupInput: requiredCheckGroup("请至少选择一个标签"),
  checkboxInput: requiredTrueValue("请同意服务条款"),
  passwordInput: requiredString("请输入密码"),
  dateInput: requiredString("请选择日期"),
  textareaInput: requiredString("请输入详细描述"),
});
