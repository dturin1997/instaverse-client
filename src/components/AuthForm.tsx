import type { Profile, Credentials } from "../types";
import { useSearchParams } from "react-router-dom";
import { useState } from "react";
import { Form, Input, Button, Alert } from "antd";
import { authenticate } from "../api";

export default function AuthForm({
  login,
}: {
  login: (profile: Profile) => void;
}) {
  const [params, setParams] = useSearchParams();
  const register = params.get("mode") === "join";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(values: Credentials) {
    setBusy(true);
    try {
      login(await authenticate(register, values));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Please try again");
      setBusy(false);
    }
  }
  return (
    <section className="panel auth">
      <h1>{register ? "Join Instaverse" : "Welcome back"}</h1>
      <p>
        {register
          ? "Make a home for your favorite moments."
          : "Log in to share what made your day."}
      </p>
      <Form
        key={String(register)}
        layout="vertical"
        onFinish={submit}
        requiredMark={false}
      >
        {register && (
          <Form.Item
            name="username"
            label="Username"
            rules={[{ required: true, whitespace: true, max: 40 }]}
          >
            <Input autoComplete="username" />
          </Form.Item>
        )}
        <Form.Item
          name="email"
          label="Email"
          rules={[{ required: true, type: "email" }]}
        >
          <Input type="email" autoComplete="email" />
        </Form.Item>
        <Form.Item
          name="password"
          label="Password"
          rules={[{ required: true, min: register ? 8 : 1 }]}
        >
          <Input.Password
            autoComplete={register ? "new-password" : "current-password"}
          />
        </Form.Item>
        {register && (
          <Form.Item
            name="confirmPassword"
            label="Confirm password"
            dependencies={["password"]}
            rules={[
              { required: true },
              ({ getFieldValue }) => ({
                validator(_, value) {
                  return value === getFieldValue("password")
                    ? Promise.resolve()
                    : Promise.reject(new Error("Passwords must match"));
                },
              }),
            ]}
          >
            <Input.Password autoComplete="new-password" />
          </Form.Item>
        )}
        {error && <Alert type="error" message={error} />}
        <Button block type="primary" htmlType="submit" loading={busy}>
          {register ? "Create account" : "Log in"}
        </Button>
        <Button
          block
          type="link"
          disabled={busy}
          onClick={() => {
            setError("");
            setParams(register ? {} : { mode: "join" }, { replace: true });
          }}
        >
          {register ? "Already a member? Log in" : "Create an account"}
        </Button>
      </Form>
    </section>
  );
}
