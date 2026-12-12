import LoginForm from "../components/auth/LoginForm";
import { useLocation, useNavigate } from "react-router-dom";

function Login({ onSuccess }) {
  const location = useLocation();
  const navigate = useNavigate();

  const handleSuccess = async (user) => {
    if (onSuccess) {
      await onSuccess(user);
    }
    navigate("/", { replace: true });
  };

  return (
    <LoginForm
      notice={location.state?.notice ?? ""}
      onSuccess={handleSuccess}
    />
  );
}

export default Login;