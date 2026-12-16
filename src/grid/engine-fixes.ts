import { IFunctionService, type BaseFunction, type BaseValueObject, type ArrayValueObject } from '@univerjs/engine-formula';
import type { Injector } from '@univerjs/core';

/** Univer 1.6.3: fungsi ini membaca isian berupa rujukan sel sebagai 0, karena satu sel dikirim sebagai larik 1x1. */
const SINGLE_CELL = ['WORKDAY.INTL', 'FILTERXML'];
export function fixEngine(injector: Injector) {
  for (const name of SINGLE_CELL) {
    const fn = injector.get(IFunctionService).getExecutor(name) as BaseFunction | undefined; if (!fn) continue;
    const original = fn.calculate.bind(fn) as (...a: BaseValueObject[]) => ReturnType<BaseFunction['calculate']>;
    fn.calculate = (...args: any[]) => original(...args.map((a: BaseValueObject | undefined, i) => { const x = a as ArrayValueObject; return a?.isArray() && i < 3 && x.getRowCount() === 1 && x.getColumnCount() === 1 ? (x.get(0, 0) ?? a) : a; }) as BaseValueObject[]);
  }
}
