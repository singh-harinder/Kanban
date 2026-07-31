"use client";

import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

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
import { signInSchema } from "@/lib/validations/auth-types";
import { signIn } from "@/lib/auth-client";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Link from "next/link";

// ─── Validation Schema ────────────────────────────────────────────────────────

type SignInFormValues = z.infer<typeof signInSchema>;

// ─── Component ────────────────────────────────────────────────────────────────

export default function SignInPage() {
  const form = useForm<SignInFormValues>({
    resolver: zodResolver(signInSchema),
    defaultValues: { usernameOrEmail: "", password: "" },
  });

  const router = useRouter();

  const onSubmit = async (values: SignInFormValues) => {
    const isEmail = values.usernameOrEmail.includes("@");

    if (isEmail) {
      const { error } = await signIn.email({
        email: values.usernameOrEmail,
        password: values.password,
      });
      if (error) {
        toast.error(
          error.message || "An unexpected error occurred. Please try again.",
          { position: "bottom-right" },
        );
      } else {
        toast.success("Signed in successfully!", { position: "bottom-right" });
        router.push("/dashboard");
      }
    } else {
      const { error } = await signIn.username({
        username: values.usernameOrEmail,
        password: values.password,
      });
      if (error) {
        toast.error(
          error.message || "An unexpected error occurred. Please try again.",
          { position: "bottom-right" },
        );
      } else {
        toast.success("Signed in successfully!", { position: "bottom-right" });
        router.push("/dashboard");
      }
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
          please sign in to your account
        </p>
      </div>

      {/* Form */}
      <Form {...form}>
        <form
          onSubmit={form.handleSubmit(onSubmit)}
          className="flex flex-col gap-5"
          noValidate
        >
          {/* Username or Email */}
          <FormField
            control={form.control}
            name="usernameOrEmail"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="text-sm font-medium text-slate-700">
                  Username or Email
                </FormLabel>
                <FormControl>
                  <Input
                    placeholder="Enter username or email"
                    autoComplete="username"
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
                    placeholder="Enter password"
                    autoComplete="current-password"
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
            {form.formState.isSubmitting ? "Signing in…" : "Sign In"}
          </Button>

          {/* Sign Up Link */}
          <p className="text-center text-sm text-slate-500">
            Don&apos;t have an account?{" "}
            <Link
              href="/sign-up"
              className="font-medium text-blue-600 hover:text-blue-700 hover:underline"
            >
              Create one here
            </Link>
          </p>
        </form>
      </Form>
    </div>
  );
}
