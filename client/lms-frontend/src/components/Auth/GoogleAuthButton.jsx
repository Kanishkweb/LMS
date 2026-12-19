import { useEffect, useRef, useState } from "react";
import { toast } from "react-hot-toast";
import { FcGoogle } from "react-icons/fc";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";

import { useTheme } from "../../context/useTheme";
import { googleAuthLogin } from "../../Redux/Slices/authSlice";

const GoogleAuthButton = ({ referralCode = "", redirectTo = "/" }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const wrapperRef = useRef(null);
  const gsiRef = useRef(null);
  const [gsiReady, setGsiReady] = useState(false);

  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();

  useEffect(() => {
    if (!clientId) return;

    let cancelled = false;
    let attempts = 0;

    const renderGoogleBtn = () => {
      if (cancelled || !window.google?.accounts?.id || !gsiRef.current) return;
      const measuredWidth = Math.min(
        400,
        Math.max(240, Math.floor(wrapperRef.current?.clientWidth || 340))
      );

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

      gsiRef.current.innerHTML = "";
      window.google.accounts.id.renderButton(gsiRef.current, {
        theme: theme === "dark" ? "filled_black" : "outline",
        size: "large",
        width: measuredWidth,
        shape: "pill",
        text: "continue_with",
        logo_alignment: "center",
      });
      setGsiReady(true);
    };

    const timer = setInterval(() => {
      attempts += 1;
      if (window.google?.accounts?.id && gsiRef.current) {
        clearInterval(timer);
        try {
          renderGoogleBtn();
        } catch {
          setGsiReady(false);
        }
      } else if (attempts > 25) {
        clearInterval(timer);
      }
    }, 200);

    const observer =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            if (window.google?.accounts?.id && gsiRef.current) {
              try {
                renderGoogleBtn();
              } catch {
                // ignore resize errors
              }
            }
          })
        : null;

    if (observer && wrapperRef.current) {
      observer.observe(wrapperRef.current);
    }

    return () => {
      cancelled = true;
      clearInterval(timer);
      observer?.disconnect();
    };
  }, [clientId, dispatch, navigate, redirectTo, referralCode, theme]);

  if (clientId) {
    return (
      <div
        ref={wrapperRef}
        className="w-full flex flex-col items-center justify-center"
      >
        <div
          className={`w-full flex items-center justify-center overflow-hidden rounded-full border transition-colors ${
            theme === "dark"
              ? "border-white/15 bg-[#131314] hover:border-[#C6FF3D]/50"
              : "border-zinc-300 bg-white hover:border-zinc-400"
          }`}
        >
          <div
            ref={gsiRef}
            className="flex w-full justify-center items-center min-h-[44px]"
          />
        </div>
        {!gsiReady && (
          <button
            type="button"
            disabled
            className="btn-secondary-brand w-full rounded-full py-2.5 mt-2 opacity-75"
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
          "Configure VITE_GOOGLE_CLIENT_ID and GOOGLE_CLIENT_ID in .env to enable Google Sign-In.",
          { icon: "🔑", id: "google-env-hint" }
        )
      }
      className="btn-secondary-brand w-full rounded-full py-2.5"
    >
      <FcGoogle className="h-5 w-5" />
      Continue with Google
    </button>
  );
};

export default GoogleAuthButton;
