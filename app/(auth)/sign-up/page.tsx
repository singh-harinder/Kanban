"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { signUpSchema } from "@/lib/validations/auth-types";
import { isUsernameAvailable, signUp } from "@/lib/auth-client";
import { useRouter } from "next/navigation";
import Link from "next/link";

// ─── Validation Schema ────────────────────────────────────────────────────────

type SignUpFormValues = z.infer<typeof signUpSchema>;

// ─── Component ────────────────────────────────────────────────────────────────

export default function SignUpPage() {
  const form = useForm<SignUpFormValues>({
    resolver: zodResolver(signUpSchema),
    defaultValues: {
      username: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const router = useRouter();

  const onSubmit = async (values: SignUpFormValues) => {
    const { error } = await signUp.email({
      email: values.email,
      username: values.username,
      password: values.password,
      name: values.username,
    });

    if (error) {
      toast.error(
        error.message || "An unexpected error occurred. Please try again.",
        {
          position: "bottom-right",
        },
      );
    } else {
      toast.success("Account created successfully!", {
        position: "bottom-right",
      });
      router.push("/dashboard");
    }
  };

  return (
    <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-[0_8px_16px_rgba(0,0,0,0.12),_0_24px_48px_rgba(0,0,0,0.10)]">
      {/* Title */}
      <div className="mb-8 flex flex-col items-center gap-1 text-center">
        <p
          style={{
            fontSize: "2.25rem",
            fontWeight: 700,
            lineHeight: 1.2,
            background: "linear-gradient(90deg, #3b82f6, #1d4ed8)",
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
            margin: 0,
          }}
        >
          Welcome
        </p>
        <p
          style={{
            fontSize: "1rem",
            fontWeight: 400,
            color: "#64748b",
            margin: 0,
          }}
        >
          please create your account
        </p>
      </div>

      {/* Form */}
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col gap-5"
          noValidate
        >
          {/* Username */}
          <FormField
            control={form.control}
            name="username"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-slate-700">
                  Username
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="johndoe"
                    autoComplete="username"
                    className="border-slate-400 focus-visible:border-blue-500 focus-visible:ring-blue-500/20"
                    {...field}
                    disabled={form.formState.isSubmitting}
                    onChange={(e) => {
                      field.onChange(e);
                      if (
                        form.getFieldState("username").error?.message ===
                        "Username is already taken"
                      ) {
                        form.clearErrors("username");
                      }
                    }}
                    onBlur={async () => {
                      field.onBlur();
                      if (
                        !form.getFieldState("username").error &&
                        field.value
                      ) {
                        const { data } = await isUsernameAvailable({
                          username: field.value,
                        });
                        if (!data?.available) {
                          form.setError("username", {
                            message: "Username is already taken",
                          });
                        }
                      }
                    }}
                  />
                </FormControl>
                <FormMessage className="text-xs" />
              </FormItem>
            )}
          />

          {/* Email */}
          <FormField
            control={form.control}
            name="email"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-slate-700">
                  Email
                </FormLabel>
                <FormControl>
                  <Input
                    type="email"
                    placeholder="john@example.com"
                    autoComplete="email"
                    className="border-slate-400 focus-visible:border-blue-500 focus-visible:ring-blue-500/20"
                    {...field}
                    disabled={form.formState.isSubmitting}
                  />
                </FormControl>
                <FormMessage className="text-xs" />
              </FormItem>
            )}
          />

          {/* Password */}
          <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-slate-700">
                  Password
                </FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    placeholder="••••••••"
                    autoComplete="new-password"
                    className="border-slate-400 focus-visible:border-blue-500 focus-visible:ring-blue-500/20"
                    {...field}
                    disabled={form.formState.isSubmitting}
                  />
                </FormControl>
                <FormMessage className="text-xs" />
              </FormItem>
            )}
          />
          {/* ConfirmPassword */}
          <FormField
            control={form.control}
            name="confirmPassword"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-slate-700">
                  Confirm Password
                </FormLabel>
                <FormControl>
                  <Input
                    type="password"
                    placeholder="••••••••"
                    autoComplete="off"
                    className="border-slate-400 focus-visible:border-blue-500 focus-visible:ring-blue-500/20"
                    {...field}
                    disabled={form.formState.isSubmitting}
                  />
                </FormControl>
                <FormMessage className="text-xs" />
              </FormItem>
            )}
          />

          {/* Submit */}
          <Button
            type="submit"
            disabled={form.formState.isSubmitting}
            className="mt-1 w-full bg-blue-600 font-semibold text-white hover:bg-blue-700 active:bg-blue-800 disabled:opacity-60"
          >
            {form.formState.isSubmitting ? "Creating account…" : "Sign Up"}
          </Button>

          {/* Sign In Link */}
          <p className="text-center text-sm text-slate-500">
            Already have an account?{" "}
            <Link
              href="/sign-in"
              className="font-medium text-blue-600 hover:text-blue-700 hover:underline"
            >
              Sign in here
            </Link>
          </p>
        </form>
      </Form>
    </div>
  );
}
