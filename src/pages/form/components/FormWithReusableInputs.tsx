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
import { useCallback, useEffect, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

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
      message: "提交失败，请检查表单中的错误",
      errors: {
        textInput: "该名称已被占用，请使用其他名称",
      },
    };
  }

  if (values.passwordInput.length < 6) {
    return {
      success: false,
      message: "提交失败，请检查表单中的错误",
      errors: {
        passwordInput: "密码长度至少需要6位字符",
      },
    };
  }

  return {
    success: true,
    message: "表单提交成功！数据已保存。",
  };
};

function FormWithReusableInputs() {
  const [submitStatus, setSubmitStatus] = useState<
    "idle" | "success" | "error"
  >("idle");
  const [successMessage, setSuccessMessage] = useState("");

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
    mode: "onSubmit",
  });

  const {
    formState: { isSubmitting },
    setError,
    reset,
    getValues,
    formState,
  } = form;

  useEffect(() => {
    if (submitStatus === "success") {
      const timer = setTimeout(() => {
        setSubmitStatus("idle");
        setSuccessMessage("");
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [submitStatus]);

  const onSubmit = useCallback(
    async (values: FormType) => {
      setSubmitStatus("idle");

      try {
        const result = await submitFormData(values);

        if (result.success) {
          setSubmitStatus("success");
          setSuccessMessage(result.message);

          toast.success(result.message, {
            duration: 5000,
            icon: <CheckCircle2 className="h-4 w-4 text-green-500" />,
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
            icon: <AlertCircle className="h-4 w-4 text-red-500" />,
          });
        }
      } catch (error) {
        setSubmitStatus("error");
        const errorMsg =
          error instanceof Error ? error.message : "提交时发生未知错误";
        toast.error(errorMsg, {
          duration: 5000,
          icon: <AlertCircle className="h-4 w-4 text-red-500" />,
        });
      }
    },
    [setError, reset]
  );

  const handleReset = useCallback(() => {
    reset();
    setSubmitStatus("idle");
    setSuccessMessage("");
  }, [reset]);

  const currentValues = getValues();
  const hasChanges = Object.values(currentValues).some(
    (val) =>
      val !== "" &&
      !(Array.isArray(val) && val.length === 0) &&
      val !== false
  );

  const fieldErrorsCount = Object.keys(formState.errors).length;

  return (
    <div className="border rounded-lg p-4 w-full">
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="grid gap-4 grid-cols-1 sm:grid-cols-2"
        >
          {submitStatus === "success" && (
            <div className="col-span-full rounded-md bg-green-50 border border-green-200 p-4 flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-green-800">
                  提交成功
                </p>
                <p className="text-sm text-green-600 mt-1">
                  {successMessage}
                </p>
              </div>
            </div>
          )}

          {submitStatus === "error" && (
            <div className="col-span-full rounded-md bg-red-50 border border-red-200 p-4 flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-red-500 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-red-800">
                  提交失败
                </p>
                <p className="text-sm text-red-600 mt-1">
                  请检查以下 {fieldErrorsCount} 个字段的错误后重试
                </p>
              </div>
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
              className="min-w-[120px]"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  提交中...
                </span>
              ) : (
                "提交表单"
              )}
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
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>正在保存您的表单数据...</span>
              </div>
            )}
          </div>
        </form>
      </Form>
    </div>
  );
}

export default FormWithReusableInputs;
