import { Button } from "@components/ui/button";
import { Form } from "@components/ui/form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { normalFormSchema } from "../schemas/normal-form-schema";
import { checkgpData, radioData, selectData } from "../mock-data/mock-data";
import CheckboxInput from "@components/inputs/checkbox-input";
import CheckGroupInput from "@components/inputs/checkgroup-Input";
import DateInput from "@components/inputs/date-input";
import PasswordInput from "@components/inputs/password-input";
import RadioInput from "@components/inputs/radio-input";
import SelectInput from "@components/inputs/select-input";
import TextInput from "@components/inputs/text-input";
import TextareaInput from "@components/inputs/textarea-input";
import { toast } from "sonner";
import { useCallback, useState } from "react";

type FormType = {
  textInput: string;
  textInputWithDesc: string;
  selectInput: string;
  checkgroupInput: string[];
  passwordInput: string;
  dateInput: string;
  checkboxInput: boolean;
  textareaInput: string;
};

type SubmitResult = {
  success: boolean;
  message: string;
  errors?: Record<string, string>;
};

const submitFormData = async (values: FormType): Promise<SubmitResult> => {
  await new Promise((resolve) => setTimeout(resolve, 1500));

  if (values.textInput.toLowerCase() === "error") {
    return {
      success: false,
      message: "提交失败，请检查您的输入",
      errors: {
        textInput: "该名称已被使用，请使用其他名称",
      },
    };
  }

  if (values.passwordInput.length < 6) {
    return {
      success: false,
      message: "提交失败，密码格式不正确",
      errors: {
        passwordInput: "密码长度至少需要6位字符",
      },
    };
  }

  return {
    success: true,
    message: "表单提交成功！您的数据已保存。",
  };
};

function FormWithReusableInputs() {
  const [submitStatus, setSubmitStatus] = useState<
    "idle" | "success" | "error"
  >("idle");

  const form = useForm<FormType>({
    resolver: zodResolver(normalFormSchema),
    defaultValues: {
      textInput: "",
      textInputWithDesc: "",
      selectInput: "",
      checkgroupInput: [],
      passwordInput: "",
      dateInput: "",
      checkboxInput: false,
      textareaInput: "",
    },
    mode: "onBlur",
  });

  const {
    formState: { isSubmitting },
    setError,
    reset,
    getValues,
  } = form;

  const onSubmit = useCallback(
    async (values: FormType) => {
      setSubmitStatus("idle");

      try {
        const result = await submitFormData(values);

        if (result.success) {
          setSubmitStatus("success");
          toast.success(result.message, {
            duration: 5000,
          });

          reset();
        } else {
          setSubmitStatus("error");

          if (result.errors) {
            Object.entries(result.errors).forEach(([field, message]) => {
              setError(field as keyof FormType, {
                type: "manual",
                message,
              });
            });
          }

          toast.error(result.message, {
            duration: 5000,
          });
        }
      } catch (error) {
        setSubmitStatus("error");
        toast.error(
          error instanceof Error ? error.message : "提交时发生未知错误",
          {
            duration: 5000,
          }
        );
      }
    },
    [setError, reset]
  );

  const handleReset = useCallback(() => {
    reset();
    setSubmitStatus("idle");
  }, [reset]);

  const currentValues = getValues();
  const hasChanges = Object.values(currentValues).some(
    (val) =>
      val !== "" &&
      !(Array.isArray(val) && val.length === 0) &&
      val !== false
  );

  return (
    <div className="border rounded-lg p-4 w-full">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="grid gap-4 grid-cols-1 sm:grid-cols-2"
        >
          {submitStatus === "success" && (
            <div className="col-span-full rounded-md bg-green-50 p-4 border border-green-200">
              <p className="text-sm text-green-800 font-medium">
                ✓ 提交成功！您可以继续填写新的表单。
              </p>
            </div>
          )}

          {submitStatus === "error" && (
            <div className="col-span-full rounded-md bg-red-50 p-4 border border-red-200">
              <p className="text-sm text-red-800 font-medium">
                ✗ 提交失败，请检查表单中的错误后重试。
              </p>
            </div>
          )}

          <div className="space-y-4">
            <TextInput
              label="表单标题"
              placeholder="请输入表单标题（输入 'error' 可模拟服务端错误）"
              name="textInput"
              withAsterisk
              form={form}
            />

            <SelectInput
              label="分类选择"
              placeholder="请选择分类"
              name="selectInput"
              data={selectData}
              withAsterisk
              form={form}
              isLoading={isSubmitting}
            />

            <DateInput
              label="日期选择"
              placeholder="请选择日期"
              name="dateInput"
              withAsterisk
              form={form}
            />

            <PasswordInput
              label="访问密码"
              placeholder="请输入密码（至少6位）"
              name="passwordInput"
              withAsterisk
              form={form}
            />

            <TextareaInput
              label="详细描述"
              placeholder="请输入详细描述信息"
              name="textareaInput"
              withAsterisk
              form={form}
            />
          </div>

          <div className="space-y-4">
            <TextInput
              label="附加信息"
              placeholder="请输入附加信息"
              description="这是一个带描述的输入字段示例"
              name="textInputWithDesc"
              withAsterisk
              form={form}
            />

            <RadioInput
              label="优先级"
              name="radioInput"
              data={radioData}
              withAsterisk
              form={form}
            />

            <CheckGroupInput
              label="标签选择"
              name="checkgroupInput"
              data={checkgpData}
              withAsterisk
              form={form}
            />

            <CheckboxInput
              label="同意服务条款"
              name="checkboxInput"
              description="勾选即表示您同意我们的服务条款和隐私政策"
              withAsterisk
              form={form}
            />
          </div>

          <div className="col-span-full flex flex-wrap items-center gap-4 pt-4 border-t">
            <Button
              type="submit"
              loading={isSubmitting}
              disabled={isSubmitting}
            >
              {isSubmitting ? "提交中..." : "提交表单"}
            </Button>

            <Button
              type="button"
              variant="secondary"
              onClick={handleReset}
              disabled={isSubmitting || (!hasChanges && submitStatus === "idle")}
            >
              重置表单
            </Button>

            {isSubmitting && (
              <p className="text-sm text-muted-foreground">
                正在提交您的表单数据，请稍候...
              </p>
            )}
          </div>
        </form>
      </Form>
    </div>
  );
}

export default FormWithReusableInputs;
