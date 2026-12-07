import { useSnackbar } from 'notistack';
import { useDispatch } from 'react-redux';
import { setCredentials } from '../../services/store/slices/authSlice';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Layout from '../../components/Layout/Layout';
import { Box, Button, Collapse, LoadingOverlay, Paper, PasswordInput, Select, Switch, Title, Tooltip, } from '@mantine/core';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { ApiService } from '../../services/api/api.service';
import { type UserSettings, type UserSettingsDto } from '../../model/user-settings';
import { useForm } from '@mantine/form';
import { parseError } from '../../utils/error-parser.utils';
import { IconDeviceFloppy, IconRefresh } from '@tabler/icons-react';
import PasswordRequirements from '../../components/PasswordRequirements/PasswordRequirements';

const EMPTY_PASSWORD_FIELDS = { currentPassword: '', newPassword: '', repeatPassword: '' };

function isChangingPassword(values: UserSettingsDto) {
  return !!(values.currentPassword || values.newPassword || values.repeatPassword);
}

export default function Settings() {
  const { t } = useTranslation();
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const queryClient = useQueryClient();
  const [initialState, setInitialState] = useState<UserSettings | null>(null);
  const [passwords, setPasswords] = useState({ newPassword: '', repeatPassword: '' });
  const { onSubmit, key, getInputProps, reset, setInitialValues } = useForm<UserSettingsDto>({
    mode: 'uncontrolled',
    initialValues: {
      displayCurrency: initialState?.displayCurrency ?? 'USD',
      showDeletedOptions: initialState?.showDeletedOptions ?? false,
      ...EMPTY_PASSWORD_FIELDS,
    },
    validate: {
      currentPassword: (value, values) => requirePasswordField(value, values),
      newPassword: (value, values) => requirePasswordField(value, values),
      repeatPassword: (value, values) =>
        requirePasswordField(value, values) ??
        (value !== values.newPassword ? t('register.errors.passwordMismatch') : null),
    },
    onValuesChange: ({ newPassword, repeatPassword }) =>
      setPasswords({ newPassword: newPassword ?? '', repeatPassword: repeatPassword ?? '' }),
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const { data: currencies } = useQuery({ queryKey: ['currencies'], queryFn: () => ApiService.getCurrencies() });

  const { error: userSettingsError, data: userSettingsResponse } = useQuery({
    queryKey: ['userSettings'],
    queryFn: () => ApiService.getUserSettings(),
  });

  function requirePasswordField(value: string | undefined, values: UserSettingsDto) {
    return isChangingPassword(values) && !value ? t('settings.errors.passwordFieldsRequired') : null;
  }

  useEffect(() => {
    if (userSettingsResponse) {
      setInitialState(userSettingsResponse);
      setInitialValues({ ...userSettingsResponse, ...EMPTY_PASSWORD_FIELDS });
      reset();
      setIsLoading(false);
    }
  }, [userSettingsResponse]);

  useEffect(() => {
    if (userSettingsError) {
      enqueueSnackbar(t(parseError(userSettingsError) ?? 'Error'), { variant: 'error' });
    }
  }, [userSettingsError]);

  function handleSubmit(values: UserSettingsDto) {
    if (!isSubmitting) {
      setIsSubmitting(true);
      const changingPassword = isChangingPassword(values);
      const { currentPassword, newPassword, repeatPassword, ...settings } = values;
      const body = changingPassword ? { ...settings, currentPassword, newPassword, repeatPassword } : settings;
      ApiService.updateUserSettings(body)
        .then(({ access_token, ...response }) => {
          if (access_token) dispatch(setCredentials(access_token));
          setInitialState(response);
          setInitialValues({ ...response, ...EMPTY_PASSWORD_FIELDS });
          reset();
          if (changingPassword) {
            enqueueSnackbar(t('settings.messages.passwordChanged'), { variant: 'success' });
          }
        })
        .catch((error) => {
          enqueueSnackbar(t(parseError(error) ?? 'Error'), { variant: 'error' });
        })
        .finally(() => {
          setIsSubmitting(false);
        });
    }
  }

  function handleSyncScheduledEvents() {
    if (!isSyncing) {
      setIsSyncing(true);
      ApiService.syncScheduledEvents()
        .then((result) => {
          enqueueSnackbar(
            t('settings.messages.synced', {
              expenses: t('settings.messages.syncedExpenses', { count: result.expenses }),
              incomes: t('settings.messages.syncedIncomes', { count: result.incomes }),
            }),
            {
              variant: 'success',
            }
          );
          queryClient.invalidateQueries();
        })
        .catch((error) => {
          enqueueSnackbar(t(parseError(error) ?? 'Error'), { variant: 'error' });
        })
        .finally(() => {
          setIsSyncing(false);
        });
    }
  }

  return (
    <>
      <Layout>
        {!isLoading && (
          <div className="container flex-grow-1 py-4">
            <div className="row justify-content-center">
              <div className="col-12 col-md-6 d-flex flex-column gap-4">
                <Title order={1} style={{ textAlign: 'center' }}>
                  {t('settings.title')}
                </Title>
                <form className="d-flex flex-column gap-4" onSubmit={onSubmit(handleSubmit)}>
                  <Paper className="p-3 d-flex flex-column gap-3">
                    <Title order={3}>{t('settings.sections.password')}</Title>
                    <PasswordInput
                      key={key('currentPassword')}
                      {...getInputProps('currentPassword')}
                      label={t('settings.controls.currentPassword')}
                      autoComplete="current-password"
                      disabled={isSubmitting}
                    />
                    <PasswordInput
                      key={key('newPassword')}
                      {...getInputProps('newPassword')}
                      label={t('settings.controls.newPassword')}
                      autoComplete="new-password"
                      disabled={isSubmitting}
                    />
                    <div>
                      <PasswordInput
                        key={key('repeatPassword')}
                        {...getInputProps('repeatPassword')}
                        label={t('settings.controls.repeatPassword')}
                        autoComplete="new-password"
                        disabled={isSubmitting}
                      />
                      <Collapse expanded={!!passwords.newPassword}>
                        <div className="pt-2">
                          <PasswordRequirements
                            password={passwords.newPassword}
                            repeatPassword={passwords.repeatPassword}
                          />
                        </div>
                      </Collapse>
                    </div>
                  </Paper>
                  <Paper className="p-3 d-flex flex-column gap-3">
                    <Title order={3}>{t('settings.sections.preferences')}</Title>
                    <Select
                      searchable
                      key={key('displayCurrency')}
                      {...getInputProps('displayCurrency')}
                      label={t('settings.controls.displayCurrency')}
                      required
                      disabled={!currencies?.length || isSubmitting}
                      data={currencies
                        ?.filter((currency) => currency.visible)
                        .map((currency) => ({
                          value: currency.code,
                          label: `(${currency.code}) ${currency.name}`,
                        }))}
                    />
                    <Switch
                      color="red"
                      key={key('showDeletedOptions')}
                      {...getInputProps('showDeletedOptions')}
                      defaultChecked={userSettingsResponse?.showDeletedOptions ?? false}
                      label={t('settings.controls.showDeletedOptions')}
                      disabled={isSubmitting}
                    />
                  </Paper>
                  <div className="d-flex justify-content-end px-3">
                    <Button variant="filled" color="green" type="submit" disabled={isSubmitting}>
                      <Box className="d-flex align-items-center gap-2">
                        <IconDeviceFloppy />
                        <span>{t('actions.save')}</span>
                      </Box>
                    </Button>
                  </div>
                </form>
                <Paper className="p-3 d-flex align-items-center justify-content-between gap-3">
                  <Title order={3}>{t('settings.userActions.title')}</Title>
                  <Tooltip label={t('settings.userActions.syncScheduledEvents')}>
                    <Button variant="outline" color="blue" onClick={handleSyncScheduledEvents} loading={isSyncing}>
                      <Box className="d-flex align-items-center gap-2">
                        <IconRefresh />
                        <span>{t('actions.sync')}</span>
                      </Box>
                    </Button>
                  </Tooltip>
                </Paper>
              </div>
            </div>
          </div>
        )}
        <LoadingOverlay visible={isLoading} zIndex={1000} loaderProps={{ size: 100, color: 'green' }} />
      </Layout>
    </>
  );
}
