import { useEffect, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { FcGoogle } from "react-icons/fc";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

import { googleAuthLogin } from "../../Redux/Slices/authSlice";

const GoogleAuthButton = ({ referralCode = "", redirectTo = "/" }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const buttonRef = useRef(null);
  const [gsiReady, setGsiReady] = useState(false);

  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();

  useEffect(() => {
    if (!clientId) return;

    let attempts = 0;
    const timer = setInterval(() => {
      attempts += 1;
      if (window.google?.accounts?.id && buttonRef.current) {
        clearInterval(timer);
        try {
          window.google.accounts.id.initialize({
            client_id: clientId,
            callback: async (response) => {
              if (!response?.credential) return;
              const res = await dispatch(
                googleAuthLogin({
                  credential: response.credential,
                  referralCode,
                })
              );
              if (res?.payload?.success) {
                navigate(redirectTo, { replace: true });
              }
            },
          });
          buttonRef.current.innerHTML = "";
          window.google.accounts.id.renderButton(buttonRef.current, {
            theme: "outline",
            size: "large",
            width: 340,
            shape: "rectangular",
            text: "continue_with",
          });
          setGsiReady(true);
        } catch {
          setGsiReady(false);
        }
      } else if (attempts > 20) {
        clearInterval(timer);
      }
    }, 200);

    return () => clearInterval(timer);
  }, [clientId, dispatch, navigate, redirectTo, referralCode]);

  if (clientId) {
    return (
      <div className="space-y-2">
        <div ref={buttonRef} className="flex justify-center min-h-[42px]" />
        {!gsiReady && (
          <button
            type="button"
            disabled
            className="btn-secondary-brand w-full py-2.5 opacity-70"
          >
            <FcGoogle className="h-5 w-5" />
            Loading Google Sign-In...
          </button>
        )}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={() =>
        toast(
          "Add VITE_GOOGLE_CLIENT_ID in client/.env and GOOGLE_CLIENT_ID in server/.env to enable live Google OAuth.",
          { icon: "🔑" }
        )
      }
      className="btn-secondary-brand w-full py-2.5"
    >
      <FcGoogle className="h-5 w-5" />
      Continue with Google
    </button>
  );
};

export default GoogleAuthButton;
