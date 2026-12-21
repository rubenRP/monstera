<script setup lang="ts">
import { isStandalonePwa } from '~/utils/isStandalonePwa'
import { authErrorKey } from '../utils/authErrors'

definePageMeta({ layout: false })

const { t } = useI18n()
const supabase = useSupabaseClient()
const { isLoaded, userId } = useAuthSession()
usePageTitle(() => t('auth.loginTitle'))

const RESEND_COOLDOWN_S = 60
const resendIn = ref(0)
let resendTimer: ReturnType<typeof setInterval> | null = null

function startResendCooldown() {
  resendIn.value = RESEND_COOLDOWN_S
  if (resendTimer) clearInterval(resendTimer)
  resendTimer = setInterval(() => {
    resendIn.value = Math.max(0, resendIn.value - 1)
    if (!resendIn.value && resendTimer) clearInterval(resendTimer)
  }, 1000)
}

onBeforeUnmount(() => {
  if (resendTimer) clearInterval(resendTimer)
})

const email = ref('')
const otp = ref('')
const sent = ref(false)
const loading = ref(false)
const verifying = ref(false)
const error = ref<string | null>(null)
const inPwa = ref(import.meta.client ? isStandalonePwa() : false)

async function sendCode() {
  loading.value = true
  error.value = null
  try {
    // The email carries a 6-digit code and a link; the link comes back here and signs in.
    const { error: err } = await supabase.auth.signInWithOtp({
      email: email.value,
      options: { emailRedirectTo: `${window.location.origin}/login` }
    })
    if (err) throw err
    sent.value = true
    otp.value = ''
    startResendCooldown()
  } catch (e: unknown) {
    error.value = t(authErrorKey(e, 'auth.sendCodeError'))
  } finally {
    loading.value = false
  }
}

async function verifyCode() {
  const code = otp.value.replace(/\D/g, '')
  if (code.length !== 6) {
    error.value = t('auth.otpInvalid')
    return
  }
  verifying.value = true
  error.value = null
  try {
    const { error: err } = await supabase.auth.verifyOtp({
      email: email.value,
      token: code,
      type: 'email'
    })
    if (err) throw err
    // The session watcher below takes it from here.
  } catch (e: unknown) {
    error.value = t(authErrorKey(e, 'auth.verifyCodeError'))
    verifying.value = false
  }
}

function resetForm() {
  sent.value = false
  otp.value = ''
  error.value = null
}

// Signed in (code, email link, or /login opened again): go straight to the app. Start after
// mount: the stored or URL session can be restored while the page is still hydrating, and a
// navigation started then is dropped. With the email link, also wait until supabase-js has
// removed the tokens from the URL hash: that triggers a router navigation that would cancel ours.
const route = useRoute()
onMounted(() => {
  watch([isLoaded, userId, () => route.hash], ([loaded, id, hash]) => {
    if (loaded && id && !hash.includes('access_token')) void navigateTo('/')
  }, { immediate: true })
})
</script>

<template>
  <AuthShell>
    <UCard class="shadow-xl shadow-primary/5">
      <UAlert
        v-if="error"
        color="error"
        :title="error"
        class="mb-4"
      />

      <form
        v-if="!sent"
        class="space-y-4"
        @submit.prevent="sendCode"
      >
        <UFormField :label="t('auth.email')">
          <UInput
            v-model="email"
            type="email"
            required
            autocomplete="email"
            class="w-full"
            :placeholder="t('auth.emailPlaceholder')"
          />
        </UFormField>
        <UButton
          type="submit"
          block
          :loading="loading"
        >
          {{ t('auth.sendCode') }}
        </UButton>
      </form>

      <template v-else>
        <UAlert
          color="success"
          :title="t('auth.checkEmail')"
          :description="inPwa ? t('auth.codeSentPwa') : t('auth.codeSent')"
          class="mb-4"
        />

        <form
          class="space-y-4"
          @submit.prevent="verifyCode"
        >
          <UFormField :label="t('auth.otpLabel')">
            <UInput
              v-model="otp"
              type="text"
              inputmode="numeric"
              autocomplete="one-time-code"
              maxlength="6"
              required
              placeholder="000000"
              class="w-full text-center text-lg tracking-widest font-mono"
            />
          </UFormField>
          <UButton
            type="submit"
            block
            :loading="verifying"
          >
            {{ t('auth.verifyCode') }}
          </UButton>
          <UButton
            type="button"
            variant="soft"
            block
            icon="i-lucide-mail"
            :loading="loading"
            :disabled="resendIn > 0"
            @click="sendCode"
          >
            {{ resendIn > 0 ? t('auth.resendIn', { seconds: resendIn }) : t('auth.resendCode') }}
          </UButton>
          <UButton
            type="button"
            variant="ghost"
            block
            :disabled="loading"
            @click="resetForm"
          >
            {{ t('auth.useAnotherEmail') }}
          </UButton>
        </form>
      </template>
    </UCard>
  </AuthShell>
</template>
