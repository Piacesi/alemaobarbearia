import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useRouter, type ErrorComponentProps } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { ExternalLink, LogOut, Plus, Trash2, TriangleAlert, Upload } from "lucide-react";
import { useId, useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";

import portraitAsset from "@/assets/barbeiro.webp.asset.json";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { MIN_PASSWORD_LENGTH } from "@/lib/password";
import type { SiteContent } from "@/lib/site-content";
import {
  adminLogin,
  adminLogout,
  changeAdminPassword,
  changeAdminUsername,
  getAdminPanel,
  saveSiteContent,
  uploadSiteImage,
} from "@/lib/site.functions";

export const Route = createFileRoute("/admin")({
  loader: () => getAdminPanel(),
  head: () => ({
    meta: [
      { title: "Painel do dono — Salão do Alemão" },
      { name: "description", content: "Área restrita do Salão do Alemão." },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
  errorComponent: AdminError,
  notFoundComponent: AdminNotFound,
});

const errorMessage = (error: unknown) =>
  error instanceof Error && error.message ? error.message : "Algo deu errado. Tente de novo.";

function AdminNotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 text-center">
      <h1 className="text-xl font-semibold">Página não encontrada</h1>
    </div>
  );
}

function AdminError({ reset }: ErrorComponentProps) {
  const router = useRouter();
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 text-center">
      <div>
        <h1 className="text-xl font-semibold">O painel não carregou</h1>
        <p className="mt-2 text-sm text-muted-foreground">Tente de novo em instantes.</p>
        <Button
          className="mt-6"
          onClick={() => {
            router.invalidate();
            reset();
          }}
        >
          Tentar de novo
        </Button>
      </div>
    </div>
  );
}

function AdminPage() {
  const panel = Route.useLoaderData();
  if (!panel.signedIn) return <LoginView />;
  return <Panel username={panel.username} passwordChanged={panel.passwordChanged} content={panel.content} />;
}

/* ------------------------------ Login ------------------------------ */

function LoginView() {
  const router = useRouter();
  const login = useServerFn(adminLogin);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [failed, setFailed] = useState(false);

  const mutation = useMutation({
    mutationFn: login,
    onSuccess: async ({ ok }) => {
      if (!ok) return setFailed(true);
      await router.invalidate();
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    setFailed(false);
    mutation.mutate({ data: { username, password } });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-foreground px-4 py-10">
      <div className="w-full max-w-sm rounded-lg bg-background p-8">
        <p className="font-display text-4xl font-black uppercase leading-none tracking-[-0.04em] text-primary">
          Alemão
        </p>
        <h1 className="mt-4 text-xl font-semibold">Painel do dono</h1>
        <p className="mt-1 text-sm text-muted-foreground">Entre para editar o site da barbearia.</p>

        <form onSubmit={onSubmit} className="mt-8 grid gap-5">
          <div className="grid gap-2">
            <Label htmlFor="login-username">Usuário</Label>
            <Input
              id="login-username"
              autoComplete="username"
              autoCapitalize="none"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="login-password">Senha</Label>
            <Input
              id="login-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>
          {failed && (
            <p role="alert" className="text-sm font-medium text-destructive">
              Usuário ou senha incorretos.
            </p>
          )}
          <Button type="submit" size="lg" disabled={mutation.isPending}>
            {mutation.isPending ? "Entrando..." : "Entrar"}
          </Button>
        </form>

        <Link to="/" className="mt-6 inline-block text-sm text-muted-foreground underline-offset-4 hover:underline">
          Voltar ao site
        </Link>
      </div>
    </div>
  );
}

/* ------------------------------ Fields ------------------------------ */

type FieldProps = {
  label: string;
  value: string;
  onChange: (value: string) => void;
  hint?: string;
  rows?: number;
  maxLength?: number;
};

function Field({ label, value, onChange, hint, rows, maxLength }: FieldProps) {
  const id = useId();
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      {rows ? (
        <Textarea
          id={id}
          rows={rows}
          value={value}
          maxLength={maxLength}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <Input id={id} value={value} maxLength={maxLength} onChange={(event) => onChange(event.target.value)} />
      )}
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

/** A list edited as text, one item per line. */
function LinesField({
  value,
  onChange,
  label,
  hint,
}: {
  label: string;
  hint?: string;
  value: string[];
  onChange: (value: string[]) => void;
}) {
  return (
    <Field
      label={label}
      {...(hint ? { hint } : {})}
      rows={Math.max(3, value.length + 1)}
      value={value.join("\n")}
      onChange={(next) => onChange(next.split("\n"))}
    />
  );
}

function Group({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="rounded-lg border border-border bg-popover p-5 sm:p-6">
      <h2 className="text-lg font-semibold">{title}</h2>
      {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      <div className="mt-5 grid gap-5">{children}</div>
    </section>
  );
}

/* ------------------------------ Panel ------------------------------ */

type PanelProps = { username: string; passwordChanged: boolean; content: SiteContent };

type ObjectSection =
  | "seo"
  | "brand"
  | "hero"
  | "servicesSection"
  | "letter"
  | "about"
  | "reviews"
  | "contactSection"
  | "contact"
  | "footer";

function Panel({ username, passwordChanged, content }: PanelProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const save = useServerFn(saveSiteContent);
  const logout = useServerFn(adminLogout);
  const [draft, setDraft] = useState(content);
  const [dirty, setDirty] = useState(false);

  const change = (update: (current: SiteContent) => SiteContent) => {
    setDraft(update);
    setDirty(true);
  };

  // Updates the fields of one object section, such as hero or contact
  const patch = <K extends ObjectSection>(key: K, values: Partial<SiteContent[K]>) =>
    change((current) => ({ ...current, [key]: { ...current[key], ...values } }));

  const saveMutation = useMutation({
    mutationFn: save,
    onSuccess: async (result) => {
      setDraft(result.content);
      setDirty(false);
      await queryClient.invalidateQueries({ queryKey: ["site-content"] });
      toast.success("Site atualizado.");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const logoutMutation = useMutation({
    mutationFn: logout,
    onSuccess: () => router.invalidate(),
    onError: (error) => toast.error(errorMessage(error)),
  });

  const { seo, brand, hero, servicesSection, services, letter, about, reviews, contactSection, hours, contact, footer } =
    draft;

  return (
    <div className="min-h-screen bg-background pb-28">
      <header className="border-b border-border bg-popover">
        <div className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-4 sm:px-6">
          <div className="min-w-0">
            <h1 className="truncate font-display text-2xl font-black uppercase leading-none tracking-[-0.04em] text-primary">
              Painel do dono
            </h1>
            <p className="mt-1 truncate text-sm text-muted-foreground">Conectado como {username}</p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Button asChild variant="outline" size="sm">
              <a href="/" target="_blank" rel="noreferrer">
                <ExternalLink aria-hidden /> Ver site
              </a>
            </Button>
            <Button variant="ghost" size="sm" disabled={logoutMutation.isPending} onClick={() => logoutMutation.mutate({})}>
              <LogOut aria-hidden /> Sair
            </Button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
        {!passwordChanged && (
          <div
            role="status"
            className="mb-6 grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-lg border border-primary bg-primary/10 p-4 text-sm"
          >
            <TriangleAlert aria-hidden className="size-5 shrink-0 text-primary" />
            <p>
              Você ainda está usando a senha inicial. Troque por uma senha só sua na aba <strong>Conta</strong>.
            </p>
          </div>
        )}

        <Tabs defaultValue="abertura">
          <TabsList className="h-auto w-full flex-wrap justify-start gap-1">
            <TabsTrigger value="abertura">Abertura</TabsTrigger>
            <TabsTrigger value="servicos">Serviços</TabsTrigger>
            <TabsTrigger value="recados">Recados</TabsTrigger>
            <TabsTrigger value="sobre">Sobre</TabsTrigger>
            <TabsTrigger value="avaliacoes">Avaliações</TabsTrigger>
            <TabsTrigger value="contato">Horários e contato</TabsTrigger>
            <TabsTrigger value="conta">Conta</TabsTrigger>
          </TabsList>

          <TabsContent value="abertura" className="mt-6 grid gap-6">
            <Group title="Nome" description="O nome gigante da abertura e a marca do menu e do rodapé.">
              <div className="grid gap-5 sm:grid-cols-3">
                <Field label="Primeira linha" value={brand.first} maxLength={14} onChange={(first) => patch("brand", { first })} />
                <Field label="Segunda linha" value={brand.last} maxLength={18} onChange={(last) => patch("brand", { last })} />
                <Field label="Marca do menu" value={brand.wordmark} maxLength={20} onChange={(wordmark) => patch("brand", { wordmark })} />
              </div>
            </Group>

            <Group title="Textos da abertura">
              <LinesField
                label="Palavras de apresentação"
                hint="Uma por linha, até 4."
                value={hero.roles}
                onChange={(roles) => patch("hero", { roles: roles.slice(0, 4) })}
              />
              <LinesField
                label="Frase principal"
                hint="Cada linha aqui é uma linha no site, até 4."
                value={hero.headline}
                onChange={(headline) => patch("hero", { headline: headline.slice(0, 4) })}
              />
              <Field label="Descrição" rows={3} maxLength={260} value={hero.description} onChange={(description) => patch("hero", { description })} />
              <div className="grid gap-5 sm:grid-cols-3">
                <Field label="Aviso do menu" value={hero.statusLabel} maxLength={24} onChange={(statusLabel) => patch("hero", { statusLabel })} />
                <Field label="Detalhe do aviso" value={hero.statusDetail} maxLength={24} onChange={(statusDetail) => patch("hero", { statusDetail })} />
                <Field label="Botão do menu" value={hero.ctaLabel} maxLength={20} onChange={(ctaLabel) => patch("hero", { ctaLabel })} />
              </div>
            </Group>

            <Group title="Foto da abertura" description="Fica melhor com uma foto da cintura para cima e fundo transparente (PNG ou WebP).">
              <PortraitField url={hero.portraitUrl} onChange={(portraitUrl) => patch("hero", { portraitUrl })} />
              <Field label="Descrição da foto" hint="Lida por quem não enxerga a imagem." value={hero.portraitAlt} maxLength={160} onChange={(portraitAlt) => patch("hero", { portraitAlt })} />
            </Group>

            <Group title="Como o site aparece no Google" description="Título da aba do navegador e o resumo mostrado nas buscas.">
              <Field label="Título do site" value={seo.title} maxLength={80} onChange={(title) => patch("seo", { title })} />
              <Field label="Resumo do site" rows={2} maxLength={200} value={seo.description} onChange={(description) => patch("seo", { description })} />
            </Group>
          </TabsContent>

          <TabsContent value="servicos" className="mt-6 grid gap-6">
            <Group title="Título da seção">
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Chamada pequena" value={servicesSection.eyebrow} maxLength={40} onChange={(eyebrow) => patch("servicesSection", { eyebrow })} />
                <Field label="Título" value={servicesSection.title} maxLength={80} onChange={(title) => patch("servicesSection", { title })} />
              </div>
              <Field label="Observação abaixo da lista" value={servicesSection.note} maxLength={200} onChange={(note) => patch("servicesSection", { note })} />
            </Group>

            {services.map((service, index) => {
              const set = (values: Partial<typeof service>) =>
                change((current) => ({
                  ...current,
                  services: current.services.map((item, position) => (position === index ? { ...item, ...values } : item)),
                }));
              return (
                <Group key={index} title={service.name || `Serviço ${index + 1}`}>
                  <div className="grid gap-5 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                    <Field label="Nome do serviço" value={service.name} maxLength={40} onChange={(name) => set({ name })} />
                    <Field label="Preço" value={service.price} maxLength={40} onChange={(price) => set({ price })} />
                  </div>
                  <Field label="Descrição do serviço" rows={3} maxLength={400} value={service.description} onChange={(description) => set({ description })} />
                  <Field
                    label="Etiquetas"
                    hint="Separe por vírgula, até 4."
                    value={service.tags.join(",")}
                    onChange={(tags) => set({ tags: tags.split(",").slice(0, 4).map((tag) => tag.slice(0, 24)) })}
                  />
                  <div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => change((current) => ({ ...current, services: current.services.filter((_, position) => position !== index) }))}
                    >
                      <Trash2 aria-hidden /> Remover serviço
                    </Button>
                  </div>
                </Group>
              );
            })}

            {services.length < 12 && (
              <div>
                <Button
                  variant="outline"
                  onClick={() =>
                    change((current) => ({
                      ...current,
                      services: [...current.services, { name: "Novo serviço", price: "", description: "", tags: [], popular: false }],
                    }))
                  }
                >
                  <Plus aria-hidden /> Adicionar serviço
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="recados" className="mt-6 grid gap-6">
            <Group title="Recados da abertura" description="A cartinha que se escreve sozinha na abertura do site. Deixe a lista vazia para escondê-la.">
              <LinesField
                label="Recados"
                hint="Um por linha, até 8. Frases curtas ficam melhores."
                value={letter.messages}
                onChange={(messages) => patch("letter", { messages: messages.slice(0, 8).map((message) => message.slice(0, 90)) })}
              />
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="Título da cartinha" value={letter.eyebrow} maxLength={40} onChange={(eyebrow) => patch("letter", { eyebrow })} />
                <Field label="Saudação" value={letter.greeting} maxLength={40} onChange={(greeting) => patch("letter", { greeting })} />
                <Field label="Carimbo" value={letter.stamp} maxLength={24} onChange={(stamp) => patch("letter", { stamp })} />
                <Field label="Texto do envelope" value={letter.sealing} maxLength={40} onChange={(sealing) => patch("letter", { sealing })} />
                <Field label="Selo postal" value={letter.postmark} maxLength={16} onChange={(postmark) => patch("letter", { postmark })} />
                <Field label="Letra do lacre" value={letter.seal} maxLength={2} onChange={(seal) => patch("letter", { seal })} />
                <Field label="Palavra do contador" value={letter.counter} maxLength={16} onChange={(counter) => patch("letter", { counter })} />
              </div>
            </Group>
          </TabsContent>

          <TabsContent value="sobre" className="mt-6 grid gap-6">
            <Group title="Sobre a barbearia">
              <Field label="Chamada pequena" value={about.eyebrow} maxLength={40} onChange={(eyebrow) => patch("about", { eyebrow })} />
              <Field label="Título" rows={2} maxLength={120} value={about.title} onChange={(title) => patch("about", { title })} />
              <Field label="Texto" rows={5} maxLength={600} value={about.text} onChange={(text) => patch("about", { text })} />
            </Group>

            {about.highlights.map((item, index) => {
              const set = (values: Partial<typeof item>) =>
                patch("about", {
                  highlights: about.highlights.map((entry, position) => (position === index ? { ...entry, ...values } : entry)),
                });
              return (
                <Group key={index} title={item.title || `Destaque ${index + 1}`}>
                  <Field label="Título do destaque" value={item.title} maxLength={80} onChange={(title) => set({ title })} />
                  <Field label="Texto do destaque" rows={2} maxLength={300} value={item.text} onChange={(text) => set({ text })} />
                  <div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => patch("about", { highlights: about.highlights.filter((_, position) => position !== index) })}
                    >
                      <Trash2 aria-hidden /> Remover destaque
                    </Button>
                  </div>
                </Group>
              );
            })}

            {about.highlights.length < 6 && (
              <div>
                <Button
                  variant="outline"
                  onClick={() => patch("about", { highlights: [...about.highlights, { title: "Novo destaque", text: "" }] })}
                >
                  <Plus aria-hidden /> Adicionar destaque
                </Button>
              </div>
            )}
          </TabsContent>

          <TabsContent value="avaliacoes" className="mt-6 grid gap-6">
            <Group title="Avaliações">
              <div className="grid gap-5 sm:grid-cols-3">
                <Field label="Chamada pequena" value={reviews.eyebrow} maxLength={40} onChange={(eyebrow) => patch("reviews", { eyebrow })} />
                <Field label="Nota" value={reviews.rating} maxLength={6} onChange={(rating) => patch("reviews", { rating })} />
                <Field label="Quantidade" value={reviews.count} maxLength={40} onChange={(count) => patch("reviews", { count })} />
              </div>
              <Field label="Resumo do que os clientes dizem" rows={3} maxLength={300} value={reviews.summary} onChange={(summary) => patch("reviews", { summary })} />
            </Group>
          </TabsContent>

          <TabsContent value="contato" className="mt-6 grid gap-6">
            <Group title="Título da seção">
              <div className="grid gap-5 sm:grid-cols-3">
                <Field label="Chamada pequena" value={contactSection.eyebrow} maxLength={40} onChange={(eyebrow) => patch("contactSection", { eyebrow })} />
                <Field label="Título" value={contactSection.title} maxLength={80} onChange={(title) => patch("contactSection", { title })} />
                <Field label="Botão do WhatsApp" value={contactSection.whatsappLabel} maxLength={40} onChange={(whatsappLabel) => patch("contactSection", { whatsappLabel })} />
              </div>
            </Group>

            <Group title="Horário de funcionamento">
              {hours.map((row, index) => {
                const set = (values: Partial<typeof row>) =>
                  change((current) => ({
                    ...current,
                    hours: current.hours.map((item, position) => (position === index ? { ...item, ...values } : item)),
                  }));
                return (
                  <div key={index} className="grid items-end gap-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
                    <Field label="Dias" value={row.days} maxLength={60} onChange={(days) => set({ days })} />
                    <Field label="Horário" value={row.time} maxLength={60} onChange={(time) => set({ time })} />
                    <Button
                      variant="outline"
                      size="icon"
                      aria-label={`Remover ${row.days || "linha"}`}
                      onClick={() => change((current) => ({ ...current, hours: current.hours.filter((_, position) => position !== index) }))}
                    >
                      <Trash2 aria-hidden />
                    </Button>
                  </div>
                );
              })}
              {hours.length < 8 && (
                <div>
                  <Button variant="outline" size="sm" onClick={() => change((current) => ({ ...current, hours: [...current.hours, { days: "", time: "" }] }))}>
                    <Plus aria-hidden /> Adicionar linha
                  </Button>
                </div>
              )}
            </Group>

            <Group title="Endereço e contato">
              <Field label="Endereço" value={contact.addressLine1} maxLength={120} onChange={(addressLine1) => patch("contact", { addressLine1 })} />
              <Field label="Bairro, cidade e CEP" value={contact.addressLine2} maxLength={160} onChange={(addressLine2) => patch("contact", { addressLine2 })} />
              <div className="grid gap-5 sm:grid-cols-2">
                <Field label="WhatsApp" hint="Com DDD. É o número que os botões de agendar abrem." value={contact.whatsapp} maxLength={24} onChange={(whatsapp) => patch("contact", { whatsapp })} />
                <Field label="Mensagem pronta do WhatsApp" value={contact.whatsappMessage} maxLength={200} onChange={(whatsappMessage) => patch("contact", { whatsappMessage })} />
                <Field label="Nome no Instagram" value={contact.instagramHandle} maxLength={60} onChange={(instagramHandle) => patch("contact", { instagramHandle })} />
                <Field label="Link do Instagram" value={contact.instagramUrl} maxLength={200} onChange={(instagramUrl) => patch("contact", { instagramUrl })} />
                <Field label="Link do Facebook" value={contact.facebookUrl} maxLength={200} onChange={(facebookUrl) => patch("contact", { facebookUrl })} />
                <Field label="Texto do rodapé" value={footer.note} maxLength={160} onChange={(note) => patch("footer", { note })} />
              </div>
            </Group>
          </TabsContent>

          <TabsContent value="conta" className="mt-6 grid gap-6">
            <UsernameForm username={username} />
            <PasswordForm />
          </TabsContent>
        </Tabs>
      </div>

      <div className="fixed inset-x-0 bottom-0 border-t border-border bg-popover/95 backdrop-blur-sm">
        <div className="mx-auto grid max-w-5xl grid-cols-[minmax(0,1fr)_auto] items-center gap-4 px-4 py-3 sm:px-6">
          <p className="min-w-0 truncate text-sm text-muted-foreground">
            {dirty ? "Há alterações que ainda não foram salvas." : "Tudo salvo."}
          </p>
          <Button size="lg" disabled={!dirty || saveMutation.isPending} onClick={() => saveMutation.mutate({ data: draft })}>
            {saveMutation.isPending ? "Salvando..." : "Salvar alterações"}
          </Button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------ Portrait ------------------------------ */

function PortraitField({ url, onChange }: { url: string; onChange: (url: string) => void }) {
  const upload = useServerFn(uploadSiteImage);
  const mutation = useMutation({
    mutationFn: upload,
    onSuccess: (result) => {
      if (!result.ok) return void toast.error(result.error);
      onChange(result.url);
      toast.success("Foto enviada. Salve as alterações para publicar.");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-5">
      <img
        src={url || portraitAsset.url}
        alt=""
        className="h-32 w-24 shrink-0 rounded-md border border-border bg-card object-contain object-bottom"
      />
      <div className="flex min-w-0 flex-wrap items-center gap-3">
        <Button asChild variant="outline">
          <label className="cursor-pointer">
            <Upload aria-hidden />
            {mutation.isPending ? "Enviando..." : "Enviar outra foto"}
            <input
              type="file"
              accept="image/png,image/jpeg,image/webp,image/avif"
              className="sr-only"
              disabled={mutation.isPending}
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (!file) return;
                const data = new FormData();
                data.append("file", file);
                mutation.mutate({ data });
              }}
            />
          </label>
        </Button>
        {url && (
          <Button variant="ghost" onClick={() => onChange("")}>
            Voltar à foto padrão
          </Button>
        )}
      </div>
    </div>
  );
}

/* ------------------------------ Account ------------------------------ */

function UsernameForm({ username }: { username: string }) {
  const router = useRouter();
  const changeUsername = useServerFn(changeAdminUsername);
  const [next, setNext] = useState(username);
  const [currentPassword, setCurrentPassword] = useState("");

  const mutation = useMutation({
    mutationFn: changeUsername,
    onSuccess: async (result) => {
      if (!result.ok) return void toast.error(result.error);
      setCurrentPassword("");
      await router.invalidate();
      toast.success("Usuário alterado.");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (next.trim().length < 3) return void toast.error("O usuário precisa ter pelo menos 3 letras.");
    mutation.mutate({ data: { username: next, currentPassword } });
  };

  return (
    <Group title="Trocar o usuário" description="O nome que você digita para entrar no painel.">
      <form onSubmit={onSubmit} className="grid gap-5 sm:max-w-md">
        <div className="grid gap-2">
          <Label htmlFor="account-username">Novo usuário</Label>
          <Input id="account-username" autoComplete="username" autoCapitalize="none" value={next} maxLength={40} onChange={(event) => setNext(event.target.value)} required />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="account-username-password">Senha atual</Label>
          <Input id="account-username-password" type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required />
        </div>
        <div>
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? "Salvando..." : "Salvar usuário"}
          </Button>
        </div>
      </form>
    </Group>
  );
}

function PasswordForm() {
  const router = useRouter();
  const changePassword = useServerFn(changeAdminPassword);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");

  const mutation = useMutation({
    mutationFn: changePassword,
    onSuccess: async (result) => {
      if (!result.ok) return void toast.error(result.error);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmation("");
      await router.invalidate();
      toast.success("Senha alterada.");
    },
    onError: (error) => toast.error(errorMessage(error)),
  });

  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (newPassword.length < MIN_PASSWORD_LENGTH) {
      return void toast.error(`A nova senha precisa ter pelo menos ${MIN_PASSWORD_LENGTH} caracteres.`);
    }
    if (newPassword !== confirmation) return void toast.error("As duas senhas novas não são iguais.");
    mutation.mutate({ data: { currentPassword, newPassword } });
  };

  return (
    <Group title="Trocar a senha" description={`Use pelo menos ${MIN_PASSWORD_LENGTH} caracteres. Os outros aparelhos conectados saem do painel.`}>
      <form onSubmit={onSubmit} className="grid gap-5 sm:max-w-md">
        <div className="grid gap-2">
          <Label htmlFor="account-current-password">Senha atual</Label>
          <Input id="account-current-password" type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="account-new-password">Nova senha</Label>
          <Input id="account-new-password" type="password" autoComplete="new-password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="account-confirm-password">Repita a nova senha</Label>
          <Input id="account-confirm-password" type="password" autoComplete="new-password" value={confirmation} onChange={(event) => setConfirmation(event.target.value)} required />
        </div>
        <div>
          <Button type="submit" disabled={mutation.isPending}>
            {mutation.isPending ? "Salvando..." : "Salvar senha"}
          </Button>
        </div>
      </form>
    </Group>
  );
}
