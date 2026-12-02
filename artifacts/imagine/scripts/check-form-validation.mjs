import assert from 'node:assert/strict';
import { z } from 'zod/v4';
import { zodResolver } from '@hookform/resolvers/zod';

// A resolver/schema mismatch can pass tsc while throwing on every invalid step.
const schema = z.object({
  projectTypes: z.array(z.string()).min(1, 'Choisissez un projet.'),
  name: z.string().trim().min(2, 'Indiquez votre nom.'),
  consent: z.boolean().refine(Boolean, 'Votre consentement est nécessaire.'),
});
const resolve = zodResolver(schema);
const options = { criteriaMode: 'all', shouldUseNativeValidation: false, fields: {} };

const empty = await resolve({ projectTypes: [], name: '', consent: false }, {}, options);
assert.ok(empty.errors.projectTypes);
assert.ok(empty.errors.name);
assert.ok(empty.errors.consent);

const stepOne = await resolve({ projectTypes: ['Patio ou terrasse'], name: '', consent: false }, {}, options);
assert.equal(stepOne.errors.projectTypes, undefined);
assert.ok(stepOne.errors.name);

const complete = await resolve({ projectTypes: ['Patio ou terrasse'], name: ' Validation ', consent: true }, {}, options);
assert.deepEqual(complete.errors, {});
assert.equal(complete.values.name, 'Validation');
console.log('Form validation: invalid, partial and complete values handled without exceptions.');
