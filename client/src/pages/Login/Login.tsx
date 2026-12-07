import type { LoginDto } from '../../model/auth';
import { useDispatch } from 'react-redux';
import { setCredentials } from '../../services/store/slices/authSlice';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router';
import { useEffect, useState } from 'react';
import axios from 'axios';
import { parseError } from '../../utils/error-parser.utils';
import { ApiService } from '../../services/api/api.service';
import { useSnackbar } from 'notistack';
import Layout from '../../components/Layout/Layout';
import { Box, Button, Paper, PasswordInput, Text, TextInput, Title } from '@mantine/core';
import { useForm } from '@mantine/form';
import { IconLogin, IconUserPlus } from '@tabler/icons-react';

function getRetryAfterSeconds(error: unknown): number | null {
  if (!axios.isAxiosError<{ retryAfter?: number }>(error) || error.response?.status !== 429) return null;
  const seconds = Number(error.response.data?.retryAfter ?? error.response.headers['retry-after']);
  return Number.isFinite(seconds) && seconds > 0 ? seconds : null;
}

function formatCountdown(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function useLockCountdown() {
  const [lockedUntil, setLockedUntil] = useState<number | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState(0);

  useEffect(() => {
    if (lockedUntil === null) return;
    const tick = () => {
      const remaining = Math.ceil((lockedUntil - Date.now()) / 1000);
      if (remaining <= 0) {
        setLockedUntil(null);
        setRemainingSeconds(0);
      } else {
        setRemainingSeconds(remaining);
      }
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [lockedUntil]);

  const lockFor = (seconds: number) => setLockedUntil(Date.now() + seconds * 1000);

  return { isLocked: lockedUntil !== null, remainingSeconds, lockFor };
}

export default function Login() {
  const { t } = useTranslation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { isLocked, remainingSeconds, lockFor } = useLockCountdown();

  const { onSubmit, key, getInputProps } = useForm<LoginDto>({
    mode: 'uncontrolled',
    initialValues: {
      username: '',
      password: '',
    },
  });

  function handleSubmit(data: LoginDto) {
    setIsSubmitting(true);
    ApiService.login(data)
      .then((credentialsResponse) => {
        setIsSubmitting(false);
        localStorage.setItem('oet_auth_jwt', credentialsResponse.access_token);
        dispatch(setCredentials(credentialsResponse.access_token));
        navigate('/');
      })
      .catch((error) => {
        setIsSubmitting(false);
        const retryAfterSeconds = getRetryAfterSeconds(error);
        if (retryAfterSeconds !== null) {
          lockFor(retryAfterSeconds);
          return;
        }
        enqueueSnackbar(t(parseError(error) ?? 'Error'), { variant: 'error' });
      });
  }

  function onSignUp() {
    navigate('/signup');
  }

  return (
    <>
      <Layout>
        <div className="container flex-grow-1 align-content-center">
          <div className="row justify-content-center mb-3">
            <div className="col-12 col-md-6">
              <Title order={1} style={{ textAlign: 'center' }}>
                {t('login.title')}
              </Title>
            </div>
          </div>
          <div className="row justify-content-center">
            <div className="col-12 col-md-6">
              <Paper className="p-3">
                <form className="d-flex flex-column gap-3 my-2" onSubmit={onSubmit(handleSubmit)}>
                  <TextInput
                    key={key('username')}
                    {...getInputProps('username')}
                    type="text"
                    label={t('login.fields.username')}
                    required
                    disabled={isSubmitting}
                  />
                  <PasswordInput
                    key={key('password')}
                    {...getInputProps('password')}
                    label={t('login.fields.password')}
                    required
                    disabled={isSubmitting}
                  />
                  {isLocked && (
                    <Text c="red" size="sm" ta="center" className="my-2">
                      {t('login.errors.lockedCountdown', { time: formatCountdown(remainingSeconds) })}
                    </Text>
                  )}
                  <div className={`d-flex justify-content-between gap-3 ${isLocked ? '' : 'mt-5'}`}>
                    <Button variant="outline" color="blue" onClick={onSignUp} disabled={isSubmitting}>
                      <Box className="d-flex align-items-center gap-2">
                        <IconUserPlus />
                        <span>{t('actions.register')}</span>
                      </Box>
                    </Button>
                    <Button variant="filled" color="green" type="submit" disabled={isSubmitting || isLocked}>
                      <Box className="d-flex align-items-center gap-2">
                        <IconLogin />
                        <span>{t('actions.login')}</span>
                      </Box>
                    </Button>
                  </div>
                </form>
              </Paper>
            </div>
          </div>
        </div>
      </Layout>
    </>
  );
}
