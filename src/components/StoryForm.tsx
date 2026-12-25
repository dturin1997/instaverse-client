import type { StoryData, Draft } from "../types";
import { useRef, useState } from "react";
import { Form, Input, Button, Alert } from "antd";
import { saveStory } from "../api";

function readImage(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Cannot read image"));
    reader.readAsDataURL(file);
  });
}

export default function StoryForm({
  story,
  save,
  cancel,
  disabled,
}: {
  story: StoryData | null;
  save: (story: StoryData) => void;
  cancel: () => void;
  disabled: boolean;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [form] = Form.useForm();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function submit(values: Draft) {
    setBusy(true);
    setError("");
    try {
      const file = fileInput.current?.files?.[0];
      if (file) {
        if (
          file.size > 5 * 1024 * 1024 ||
          !/^image\/(jpeg|png|webp|gif)$/.test(file.type)
        )
          throw new Error("Choose a JPG, PNG, GIF or WebP up to 5 MB.");
        values.image = await readImage(file);
      }
      const saved = await saveStory(story?._id, values);
      form.resetFields();
      if (fileInput.current) fileInput.current.value = "";
      save(saved);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Please try again");
    } finally {
      setBusy(false);
    }
  }
  return (
    <>
      <h2>{story ? "Edit story" : "Share a story"}</h2>
      <Form
        layout="vertical"
        form={form}
        initialValues={story || {}}
        onFinish={submit}
        requiredMark={false}
      >
        <Form.Item
          name="caption"
          label="Caption"
          rules={[{ required: true, whitespace: true }]}
        >
          <Input.TextArea
            placeholder="What made you smile today?"
            rows={3}
            maxLength={2200}
          />
        </Form.Item>
        <Form.Item name="tags" label="Tags (optional)">
          <Input maxLength={300} placeholder="Travel Food Friends" />
        </Form.Item>
        <label>
          Photo {story ? "(leave blank to keep)" : "(up to 5 MB)"}
          <input
            ref={fileInput}
            type="file"
            required={!story}
            accept="image/jpeg,image/png,image/webp,image/gif"
          />
        </label>
        {error && <Alert type="error" message={error} />}
        <Button
          htmlType="submit"
          block
          type="primary"
          loading={busy}
          disabled={disabled}
        >
          {story ? "Save changes" : "Publish story"}
        </Button>
        {story && (
          <Button block type="link" disabled={busy} onClick={cancel}>
            Cancel
          </Button>
        )}
      </Form>
    </>
  );
}
