import type { Session } from "../types";
import { Link } from "react-router-dom";
import { Button } from "antd";
import { CameraOutlined } from "@ant-design/icons";

export default function AppBar({
  user,
  logout,
}: {
  user: Session | null;
  logout: () => void;
}) {
  return (
    <header>
      <nav>
        <Link className="brand" to="/">
          <CameraOutlined /> Instaverse
        </Link>
        {user ? (
          <>
            <span className="account">{user.username}</span>
            <Button onClick={logout}>Log out</Button>
          </>
        ) : (
          <Link className="sign-in" to="/authform">
            Log in
          </Link>
        )}
      </nav>
    </header>
  );
}
