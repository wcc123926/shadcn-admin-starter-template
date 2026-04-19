import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { useBlocker } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@components/ui/dialog";
import { Button } from "@components/ui/button";
import { Form } from "@components/ui/form";
import PageTitle from "@components/commons/page-title";
import TextInput from "@components/inputs/text-input";
import TextareaInput from "@components/inputs/textarea-input";
import { profileSchema, ProfileFormData } from "./schemas/profile-schema";

function ProfilePage() {
  const { t } = useTranslation();
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showUnsavedChangesDialog, setShowUnsavedChangesDialog] = useState(false);
  const [pendingNavigation, setPendingNavigation] = useState<any>(null);

  const form = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: "张三",
      email: "zhangsan@example.com",
      phone: "13800138000",
      bio: "这是我的个人简介，欢迎访问我的个人主页。",
    },
  });

  useEffect(() => {
    const subscription = form.watch(() => {
      setHasUnsavedChanges(form.formState.isDirty);
      setSaveError(false);
    });
    return () => subscription.unsubscribe();
  }, [form]);

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      hasUnsavedChanges &&
      currentLocation.pathname !== nextLocation.pathname
  );

  useEffect(() => {
    if (blocker.state === "blocked") {
      setPendingNavigation(blocker);
      setShowUnsavedChangesDialog(true);
    }
  }, [blocker]);

  const handleConfirmNavigation = () => {
    if (pendingNavigation) {
      pendingNavigation.proceed();
      setShowUnsavedChangesDialog(false);
      setPendingNavigation(null);
    }
  };

  const handleCancelNavigation = () => {
    if (pendingNavigation) {
      pendingNavigation.reset();
      setShowUnsavedChangesDialog(false);
      setPendingNavigation(null);
    }
  };

  const handleSave = async (values: ProfileFormData) => {
    setIsSaving(true);
    setSaveError(false);

    try {
      await new Promise((resolve, reject) => {
        setTimeout(() => {
          const success = Math.random() > 0.3;
          if (success) {
            resolve(true);
          } else {
            reject(new Error("保存失败，请稍后重试"));
          }
        }, 1500);
      });

      form.reset(values);
      setHasUnsavedChanges(false);
      toast.success("个人资料保存成功！");
    } catch (error) {
      setSaveError(true);
      toast.error(error instanceof Error ? error.message : "保存失败，请稍后重试");
    } finally {
      setIsSaving(false);
    }
  };

  const handleReset = () => {
    form.reset();
    setHasUnsavedChanges(false);
    setSaveError(false);
    toast.info("已重置所有修改");
  };

  return (
    <div className="grid gap-4 grid-cols-1">
      <PageTitle
        title={t("profile.pageTitle", "个人资料")}
        desc={t("profile.pageDesc", "管理您的个人信息和设置")}
      />

      <div className="border rounded-lg p-4 w-full">
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSave)}
            className="grid gap-4 grid-cols-1 sm:grid-cols-2"
          >
            <div className="space-y-4">
              <TextInput
                label="姓名"
                placeholder="请输入您的姓名"
                name="name"
                withAsterisk
                form={form}
              />

              <TextInput
                label="邮箱"
                placeholder="请输入您的邮箱"
                name="email"
                withAsterisk
                form={form}
              />

              <TextInput
                label="手机号码"
                placeholder="请输入您的手机号码（选填）"
                name="phone"
                form={form}
              />
            </div>

            <div className="space-y-4">
              <TextareaInput
                label="个人简介"
                placeholder="请输入您的个人简介（选填）"
                name="bio"
                form={form}
              />

              {saveError && (
                <div className="p-3 bg-destructive/10 border border-destructive rounded-md text-destructive text-sm">
                  保存失败，请检查网络连接后重试
                </div>
              )}
            </div>

            <div className="space-x-4">
              <Button
                type="submit"
                disabled={isSaving || !hasUnsavedChanges}
                className="relative"
              >
                {isSaving ? (
                  <>
                    <span className="opacity-0">保存</span>
                    <span className="absolute inset-0 flex items-center justify-center">
                      <svg
                        className="animate-spin h-4 w-4 mr-2"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        ></path>
                      </svg>
                      保存中...
                    </span>
                  </>
                ) : (
                  "保存"
                )}
              </Button>

              <Button
                type="button"
                onClick={handleReset}
                variant="secondary"
                disabled={isSaving || !hasUnsavedChanges}
              >
                重置
              </Button>
            </div>
          </form>
        </Form>
      </div>

      <Dialog
        open={showUnsavedChangesDialog}
        onOpenChange={(open) => {
          if (!open) {
            handleCancelNavigation();
          }
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>有未保存的更改</DialogTitle>
            <DialogDescription>
              您对个人资料所做的更改尚未保存。离开此页面将丢失这些更改。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex gap-2 sm:gap-0">
            <Button
              type="button"
              variant="secondary"
              onClick={handleCancelNavigation}
            >
              留在此页面
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={handleConfirmNavigation}
            >
              放弃更改并离开
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export { ProfilePage };
