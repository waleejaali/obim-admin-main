import { useEffect, useState, type ReactNode } from "react";
import { Helmet } from "react-helmet-async";
import { X, ChevronUp, ChevronDown } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { useAppSettings, useSaveSettings } from "@/hooks/useFirestore";
import type { AppSettings } from "@/lib/types";

export default function SettingPage() {
  const { data: settings, isLoading, isError } = useAppSettings();
  const saveSettings = useSaveSettings();

  const handleSave = (partial: Partial<AppSettings>) => {
    saveSettings.mutate(partial);
  };

  return (
    <>
      <Helmet>
        <title>Setting — OBIM LIVE</title>
      </Helmet>
      <DashboardShell title="Setting">
        {isLoading ? (
          <p className="text-sm text-white/60">Loading settings...</p>
        ) : isError || !settings ? (
          <p className="text-sm text-red-400">Failed to load settings.</p>
        ) : (
          <div className="space-y-10">
            <Section title="Setting">
              <Card>
                <GeneralSettings
                  settings={settings}
                  saving={saveSettings.isPending}
                  onSave={handleSave}
                />
              </Card>
            </Section>

            <Section title="Coin Setting">
              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <CoinSetup settings={settings} saving={saveSettings.isPending} onSave={handleSave} />
                </Card>
                <Card>
                  <RedeemSetting
                    settings={settings}
                    saving={saveSettings.isPending}
                    onSave={handleSave}
                  />
                </Card>
              </div>
            </Section>

            <div className="grid gap-6 lg:grid-cols-2">
              <Section title="App Payment">
                <Card>
                  <WithdrawMethod
                    title="Withdraw Method"
                    gateways={settings.appPaymentGateways}
                    saving={saveSettings.isPending}
                    onSave={(appPaymentGateways) => handleSave({ appPaymentGateways })}
                  />
                </Card>
              </Section>
              <Section title="Website Payment">
                <Card>
                  <WithdrawMethod
                    title="Redeem Setting"
                    gateways={settings.websitePaymentGateways}
                    saving={saveSettings.isPending}
                    onSave={(websitePaymentGateways) => handleSave({ websitePaymentGateways })}
                  />
                </Card>
              </Section>
            </div>

            <Section title="Zegocloud Setting">
              <div className="grid gap-6 lg:grid-cols-2">
                <Card>
                  <ZegocloudSettings
                    settings={settings}
                    saving={saveSettings.isPending}
                    onSave={handleSave}
                  />
                </Card>
              </div>
            </Section>

            <Section title="Payment Setting">
              <div className="space-y-6">
                <div className="grid gap-6 lg:grid-cols-2">
                  <Card>
                    <PaymentProvider
                      name="Stripe"
                      publishableKey={settings.stripePublishableKey}
                      secretKey={settings.stripeSecretKey}
                      saving={saveSettings.isPending}
                      onSave={(keys) =>
                        handleSave({
                          stripePublishableKey: keys.publishableKey,
                          stripeSecretKey: keys.secretKey,
                        })
                      }
                    />
                  </Card>
                  <Card>
                    <PaymentProvider
                      name="Paypal"
                      publishableKey={settings.paypalClientId}
                      secretKey={settings.paypalSecretKey}
                      saving={saveSettings.isPending}
                      onSave={(keys) =>
                        handleSave({
                          paypalClientId: keys.publishableKey,
                          paypalSecretKey: keys.secretKey,
                        })
                      }
                    />
                  </Card>
                </div>
                <div className="grid gap-6 lg:grid-cols-2">
                  <Card>
                    <PaymentProvider
                      name="Venmo"
                      publishableKey={settings.venmoClientId}
                      secretKey={settings.venmoSecretKey}
                      saving={saveSettings.isPending}
                      onSave={(keys) =>
                        handleSave({
                          venmoClientId: keys.publishableKey,
                          venmoSecretKey: keys.secretKey,
                        })
                      }
                    />
                  </Card>
                </div>
              </div>
            </Section>

            {saveSettings.isSuccess ? (
              <p className="text-sm text-emerald-400">Settings saved.</p>
            ) : null}
            {saveSettings.isError ? (
              <p className="text-sm text-red-400">
                {saveSettings.error instanceof Error
                  ? saveSettings.error.message
                  : "Failed to save settings."}
              </p>
            ) : null}
          </div>
        )}
      </DashboardShell>
    </>
  );
}

/* --- shared --- */

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <div className="mb-5">
        <h2 className="inline-block pb-2 text-lg font-semibold text-white">{title}</h2>
        <div className="h-[2px] w-full max-w-md bg-gradient-to-r from-[#ef4f6b] to-transparent" />
      </div>
      {children}
    </div>
  );
}

function Card({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-2xl bg-[#1f1330] p-6 shadow-[0_4px_30px_rgba(0,0,0,0.25)]">
      {children}
    </div>
  );
}

function Label({ children }: { children: ReactNode }) {
  return <label className="mb-2 block text-sm text-white/80">{children}</label>;
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full rounded-lg bg-[#1a0f24] px-4 py-3 text-sm text-white placeholder:text-white/40 outline-none focus:ring-2 focus:ring-white/10 ${props.className ?? ""}`}
    />
  );
}

function SubmitBtn({
  onClick,
  disabled,
}: {
  onClick?: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className="rounded-lg bg-gradient-to-b from-[#ef4f6b] to-[#d63a55] px-8 py-2.5 text-sm font-semibold text-white hover:brightness-110 disabled:opacity-60"
    >
      {disabled ? "Saving..." : "Submit"}
    </button>
  );
}

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!value)}
      className={`relative h-6 w-11 rounded-full transition ${value ? "bg-[#f59e0b]" : "bg-white/20"}`}
      aria-pressed={value}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition ${value ? "left-[22px]" : "left-0.5"}`}
      />
    </button>
  );
}

function NumberStepper({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  return (
    <div className="relative">
      <input
        type="text"
        value={value.toLocaleString()}
        onChange={(e) => onChange(Number(e.target.value.replace(/,/g, "")) || 0)}
        className="w-full rounded-lg bg-[#1a0f24] px-4 py-3 pr-9 text-sm text-white outline-none"
      />
      <div className="absolute right-2 top-1/2 flex -translate-y-1/2 flex-col">
        <button
          type="button"
          onClick={() => onChange(value + 1)}
          className="text-white/60 hover:text-white"
        >
          <ChevronUp className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onChange(Math.max(0, value - 1))}
          className="text-white/60 hover:text-white"
        >
          <ChevronDown className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}

type SectionProps = {
  settings: AppSettings;
  saving: boolean;
  onSave: (partial: Partial<AppSettings>) => void;
};

/* --- sections --- */

function GeneralSettings({ settings, saving, onSave }: SectionProps) {
  const [appActive, setAppActive] = useState(settings.appActive);
  const [privacyPolicyUrl, setPrivacyPolicyUrl] = useState(settings.privacyPolicyUrl);
  const [privacyPolicyText, setPrivacyPolicyText] = useState(settings.privacyPolicyText);

  useEffect(() => {
    setAppActive(settings.appActive);
    setPrivacyPolicyUrl(settings.privacyPolicyUrl);
    setPrivacyPolicyText(settings.privacyPolicyText);
  }, [settings]);

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-4">
        <span className="text-base font-semibold text-white">Is App Active</span>
        <Toggle value={appActive} onChange={setAppActive} />
      </div>
      <div>
        <Label>Privacy Policy Link</Label>
        <Input
          value={privacyPolicyUrl}
          onChange={(e) => setPrivacyPolicyUrl(e.target.value)}
          placeholder="https://..."
        />
      </div>
      <div>
        <Label>Privacy Policy Text</Label>
        <Input
          value={privacyPolicyText}
          onChange={(e) => setPrivacyPolicyText(e.target.value)}
          placeholder="Privacy policy text"
        />
      </div>
      <div className="flex justify-end">
        <SubmitBtn
          disabled={saving}
          onClick={() => onSave({ appActive, privacyPolicyUrl, privacyPolicyText })}
        />
      </div>
    </div>
  );
}

function CoinSetup({ settings, saving, onSave }: SectionProps) {
  const [coinRate, setCoinRate] = useState(settings.coinRate);

  useEffect(() => {
    setCoinRate(settings.coinRate);
  }, [settings]);

  return (
    <div>
      <h3 className="mb-5 text-base font-semibold text-white">Coin Setup</h3>
      <div>
        <Label>Coin Rate</Label>
        <Input
          value={coinRate}
          onChange={(e) => setCoinRate(e.target.value)}
          placeholder="0.0106 Dollar"
        />
      </div>
      <div className="mt-5 flex justify-end">
        <SubmitBtn disabled={saving} onClick={() => onSave({ coinRate })} />
      </div>
    </div>
  );
}

function RedeemSetting({ settings, saving, onSave }: SectionProps) {
  const [redeemMin, setRedeemMin] = useState(settings.redeemMin);
  const [redeemMax, setRedeemMax] = useState(settings.redeemMax);

  useEffect(() => {
    setRedeemMin(settings.redeemMin);
    setRedeemMax(settings.redeemMax);
  }, [settings]);

  return (
    <div>
      <h3 className="mb-5 text-base font-semibold text-white">Redeem Setting</h3>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Minimum Coin for cash out</Label>
          <NumberStepper value={redeemMin} onChange={setRedeemMin} />
        </div>
        <div>
          <Label>Maximum Coin for cash out</Label>
          <NumberStepper value={redeemMax} onChange={setRedeemMax} />
        </div>
      </div>
      <div className="mt-5 flex justify-end">
        <SubmitBtn disabled={saving} onClick={() => onSave({ redeemMin, redeemMax })} />
      </div>
    </div>
  );
}

function WithdrawMethod({
  title,
  gateways: initialGateways,
  saving,
  onSave,
}: {
  title: string;
  gateways: string[];
  saving: boolean;
  onSave: (gateways: string[]) => void;
}) {
  const [items, setItems] = useState(initialGateways);
  const [newGateway, setNewGateway] = useState("");

  useEffect(() => {
    setItems(initialGateways);
  }, [initialGateways]);

  const addGateway = () => {
    const value = newGateway.trim();
    if (!value || items.includes(value)) return;
    setItems([...items, value]);
    setNewGateway("");
  };

  return (
    <div>
      <h3 className="mb-5 text-base font-semibold text-white">{title}</h3>
      <Label>Payment Gateway</Label>
      <div className="min-h-[60px] rounded-lg bg-[#1a0f24] p-3">
        <div className="flex flex-wrap items-center gap-2">
          {items.map((g) => (
            <span
              key={g}
              className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-b from-[#ef4f6b] to-[#d63a55] px-3 py-1 text-xs font-medium text-white"
            >
              {g}
              <button
                type="button"
                onClick={() => setItems(items.filter((i) => i !== g))}
                className="flex h-4 w-4 items-center justify-center rounded-full bg-black/40 hover:bg-black/60"
                aria-label={`Remove ${g}`}
              >
                <X className="h-2.5 w-2.5" />
              </button>
            </span>
          ))}
          <input
            value={newGateway}
            onChange={(e) => setNewGateway(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                addGateway();
              }
            }}
            placeholder="Add gateway"
            className="min-w-[100px] flex-1 bg-transparent text-sm text-white placeholder:text-white/50 outline-none"
          />
        </div>
      </div>
      <div className="mt-5 flex justify-end">
        <SubmitBtn disabled={saving} onClick={() => onSave(items)} />
      </div>
    </div>
  );
}

function ZegocloudSettings({ settings, saving, onSave }: SectionProps) {
  const [zegocloudAppId, setZegocloudAppId] = useState(settings.zegocloudAppId);
  const [zegocloudAppSign, setZegocloudAppSign] = useState(settings.zegocloudAppSign);

  useEffect(() => {
    setZegocloudAppId(settings.zegocloudAppId);
    setZegocloudAppSign(settings.zegocloudAppSign);
  }, [settings]);

  return (
    <div>
      <h3 className="mb-5 text-base font-semibold text-white">Zegocloud</h3>
      <div className="space-y-4">
        <div>
          <Label>Key</Label>
          <Input
            value={zegocloudAppId}
            onChange={(e) => setZegocloudAppId(e.target.value)}
            placeholder="App ID"
          />
        </div>
        <div>
          <Label>Certificate</Label>
          <Input
            value={zegocloudAppSign}
            onChange={(e) => setZegocloudAppSign(e.target.value)}
            placeholder="App Sign"
          />
        </div>
      </div>
      <div className="mt-5 flex justify-end">
        <SubmitBtn disabled={saving} onClick={() => onSave({ zegocloudAppId, zegocloudAppSign })} />
      </div>
    </div>
  );
}

function PaymentProvider({
  name,
  publishableKey: initialPublishableKey,
  secretKey: initialSecretKey,
  saving,
  onSave,
}: {
  name: string;
  publishableKey: string;
  secretKey: string;
  saving: boolean;
  onSave: (keys: { publishableKey: string; secretKey: string }) => void;
}) {
  const [publishableKey, setPublishableKey] = useState(initialPublishableKey);
  const [secretKey, setSecretKey] = useState(initialSecretKey);

  useEffect(() => {
    setPublishableKey(initialPublishableKey);
    setSecretKey(initialSecretKey);
  }, [initialPublishableKey, initialSecretKey]);

  return (
    <div>
      <h3 className="mb-5 text-base font-semibold text-white">{name}</h3>
      <div className="space-y-4">
        <div>
          <Label>
            <span className="font-semibold text-white">{name}</span> Publishable Key
          </Label>
          <Input
            value={publishableKey}
            onChange={(e) => setPublishableKey(e.target.value)}
            placeholder={`${name} publishable key`}
          />
        </div>
        <div>
          <Label>
            <span className="font-semibold text-white">{name}</span> Secret Key
          </Label>
          <Input
            type="password"
            value={secretKey}
            onChange={(e) => setSecretKey(e.target.value)}
            placeholder={`${name} secret key`}
          />
        </div>
      </div>
      <div className="mt-5 flex justify-end">
        <SubmitBtn
          disabled={saving}
          onClick={() => onSave({ publishableKey, secretKey })}
        />
      </div>
    </div>
  );
}
