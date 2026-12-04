import React, { useEffect, useRef } from 'react';

type GoogleCredentialResponse = { credential?: string };

type GoogleIdentityServices = {
  accounts: {
    id: {
      initialize: (options: {
        client_id: string;
        callback: (response: GoogleCredentialResponse) => void;
      }) => void;
      renderButton: (
        parent: HTMLElement,
        options: {
          type: 'standard';
          theme: 'outline';
          size: 'large';
          text: 'continue_with';
          shape: 'pill';
          width: number;
          locale: string;
        },
      ) => void;
    };
  };
};

declare global {
  interface Window {
    google?: GoogleIdentityServices;
  }
}

type Props = {
  onCredential: (idToken: string) => void;
  onError: (message: string) => void;
  disabled?: boolean;
};

const GOOGLE_WEB_CLIENT_ID =
  process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID ||
  '771126924208-3p9nlp8d0bd3oc8mra7c9bcrh927afng.apps.googleusercontent.com';
const GOOGLE_SCRIPT_ID = 'google-identity-services';
const GOOGLE_SCRIPT_URL = 'https://accounts.google.com/gsi/client';

export default function GoogleWebSignInButton({
  onCredential,
  onError,
  disabled = false,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const onCredentialRef = useRef(onCredential);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onCredentialRef.current = onCredential;
    onErrorRef.current = onError;
  }, [onCredential, onError]);

  useEffect(() => {
    let active = true;

    const renderGoogleButton = () => {
      if (!active || !containerRef.current || !window.google) return;

      window.google.accounts.id.initialize({
        client_id: GOOGLE_WEB_CLIENT_ID,
        callback: ({ credential }) => {
          if (credential) onCredentialRef.current(credential);
          else onErrorRef.current('O Google não retornou um token de identidade.');
        },
      });
      window.google.accounts.id.renderButton(containerRef.current, {
        type: 'standard',
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
        shape: 'pill',
        width: 280,
        locale: 'pt-BR',
      });
    };

    let script = document.getElementById(GOOGLE_SCRIPT_ID) as HTMLScriptElement | null;
    if (window.google) {
      renderGoogleButton();
    } else if (script) {
      script.addEventListener('load', renderGoogleButton, { once: true });
      script.addEventListener(
        'error',
        () => onErrorRef.current('Não foi possível carregar o login do Google.'),
        { once: true },
      );
    } else {
      script = document.createElement('script');
      script.id = GOOGLE_SCRIPT_ID;
      script.src = GOOGLE_SCRIPT_URL;
      script.async = true;
      script.defer = true;
      script.addEventListener('load', renderGoogleButton, { once: true });
      script.addEventListener(
        'error',
        () => onErrorRef.current('Não foi possível carregar o login do Google.'),
        { once: true },
      );
      document.head.appendChild(script);
    }

    return () => {
      active = false;
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-label="Entrar com Google"
      aria-disabled={disabled}
      style={{
        width: 280,
        minHeight: 40,
        marginTop: 12,
        display: 'flex',
        justifyContent: 'center',
        pointerEvents: disabled ? 'none' : 'auto',
        opacity: disabled ? 0.6 : 1,
      }}
    />
  );
}
