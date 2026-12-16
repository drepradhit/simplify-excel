import { test } from 'vitest';
import { both, t } from '../../../tests/harness';
import a from './work-hours';

test('jam biasa dan lewat tengah malam', async () => { await both(a, { Data: [['Masuk', 'Pulang'], [t('08:00'), t('17:30')], [t('22:00'), t('06:00')]] }, {}, [['Lama kerja'], [0.3958333333], [0.3333333333]]); });
test('salah satu jam kosong', async () => { await both(a, { Data: [['Masuk', 'Pulang'], [t('08:00'), null], [t('08:00'), t('09:00')]] }, {}, [['Lama kerja'], [''], [0.04166666667]]); });
test('teks jadi error', async () => { await both(a, { Data: [['Masuk', 'Pulang'], [t('08:00'), 'izin'], [t('08:00'), t('20:00')]] }, { pulang: 'Pulang' }, [['Lama kerja'], ['#VALUE!'], [0.5]]); });
