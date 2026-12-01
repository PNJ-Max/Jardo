import { useLocalSearchParams } from 'expo-router';
import { type ReactNode, useState } from 'react';

import {
  useDefaultHarvestUnit,
  useDeleteJournalEntry,
  useJournalEntry,
  useSaveJournalEntry,
  useSpace,
  useSpaces,
} from '@/api/queries';
import type { Id, JournalEntry, JournalEntryKind, MeasureUnit, Space } from '@/api/types';
import { FormTarget } from '@/components/form-target';
import { ZoneSelect } from '@/components/zone-select';
import {
  fieldError,
  Button,
  ChipSelect,
  DateField,
  Field,
  FormPending,
  FormScreen,
  leaveForm,
  useChanged,
} from '@/components/ui';
import { confirm, notify } from '@/lib/confirm';
import { today } from '@/lib/dates';
import {
  decimalText,
  entryKinds,
  entryKindsFor,
  harvestUnits,
  isWoodKind,
  measureUnits,
  parseDecimal,
  targetLabel,
} from '@/lib/garden';

type Target = { spaceId: Id; zoneId: Id | null; itemId: Id | null; label: string };

/**
 * Noter ou corriger une intervention. La cible vient de l'écran d'où l'on arrive.
 *   /entry/form?spaceId=1&zoneId=2&itemId=7&label=…   → nouvelle intervention
 *   /entry/form?id=30                                  → correction
 *   /entry/form                                        → nouvelle intervention, espace à choisir
 */
export default function EntryFormScreen() {
  const params = useLocalSearchParams<{ id?: string; spaceId?: string; zoneId?: string; itemId?: string; label?: string }>();

  if (params.id) return <EditEntry id={params.id} />;
  if (!params.spaceId) return <NewEntryInGarden />;
  return (
    <EntryFormInSpace
      target={{
        spaceId: params.spaceId!,
        zoneId: params.zoneId || null,
        itemId: params.itemId || null,
        label: params.label ?? '',
      }}
    />
  );
}

function EditEntry({ id }: { id: Id }) {
  const entry = useJournalEntry(id);
  if (entry.isPending || entry.error) {
    return <FormPending title="Corriger l'intervention" error={entry.error} onRetry={entry.refetch} />;
  }
  return <EntryFormInSpace entry={entry.data} target={{ ...entry.data, label: targetLabel(entry.data) }} />;
}

/** Depuis le journal du jardin : l'espace, puis la zone, se choisissent dans le formulaire. */
function NewEntryInGarden() {
  const spaces = useSpaces();
  const [spaceId, setSpaceId] = useState<Id>();
  const [zoneId, setZoneId] = useState<Id | null>(null);
  if (spaces.isPending || spaces.error) {
    return <FormPending title="Noter une intervention" error={spaces.error} onRetry={spaces.refetch} />;
  }

  const chosenId = spaceId ?? (spaces.data.length === 1 ? spaces.data[0].id : undefined);
  return (
    <EntryForm
      target={{ spaceId: chosenId ?? '', zoneId, itemId: null, label: '' }}
      space={spaces.data.find((space) => space.id === chosenId)}
      defaultUnit="Kilograms"
      place={
        <>
          <ChipSelect
            label="Espace"
            options={spaces.data.map((space) => ({ value: space.id, label: space.name }))}
            value={chosenId}
            onChange={(id) => {
              setSpaceId(id);
              setZoneId(null);
            }}
          />
          {chosenId && <ZoneSelect spaceId={chosenId} value={zoneId} onChange={setZoneId} />}
        </>
      }
    />
  );
}

/** Les types d'intervention proposés dépendent du type d'espace. */
function EntryFormInSpace({ entry, target }: { entry?: JournalEntry; target: Target }) {
  const space = useSpace(target.spaceId);
  const unit = useDefaultHarvestUnit(entry?.quantityUnit ? null : target.itemId);
  if (space.isPending || space.error || unit.isLoading) {
    return (
      <FormPending
        title={entry ? "Corriger l'intervention" : 'Noter une intervention'}
        error={space.error}
        onRetry={space.refetch}
      />
    );
  }
  return <EntryForm entry={entry} target={target} space={space.data} defaultUnit={unit.data ?? 'Kilograms'} />;
}

function EntryForm({
  entry,
  target,
  space,
  defaultUnit,
  place,
}: {
  entry?: JournalEntry;
  target: Target;
  /** Absent tant que l'espace reste à choisir dans `place`. */
  space: Space | undefined;
  defaultUnit: MeasureUnit;
  /** Le choix de la cible, à la place du rappel d'une cible déjà connue. */
  place?: ReactNode;
}) {
  const save = useSaveJournalEntry();
  const remove = useDeleteJournalEntry();
  const kinds = space ? entryKindsFor(space.kind) : [];
  const [chosenKind, setKind] = useState<JournalEntryKind | undefined>(entry?.kind);
  // Changer d'espace peut retirer le type déjà choisi : le bois n'a pas sa place au potager.
  const kind = chosenKind && kinds.includes(chosenKind) ? chosenKind : undefined;
  const [date, setDate] = useState(entry?.date ?? today());
  const [note, setNote] = useState(entry?.note ?? '');
  const [quantityText, setQuantityText] = useState(entry?.quantity ? decimalText(entry.quantity) : '');
  const [harvestUnit, setHarvestUnit] = useState<MeasureUnit>(
    entry?.quantityUnit && entry.quantityUnit !== 'Steres' ? entry.quantityUnit : defaultUnit,
  );
  const [heightText, setHeightText] = useState(entry?.heightCm ? String(entry.heightCm) : '');
  const [problem, setProblem] = useState(entry?.problem ?? '');
  const [treatment, setTreatment] = useState(entry?.treatment ?? '');
  const changed = useChanged([target.spaceId, target.zoneId, kind, date, note, quantityText, harvestUnit, heightText, problem, treatment]);

  const isHarvest = kind === 'Harvest';
  const isWood = kind !== undefined && isWoodKind(kind);
  const hasHeight = kind === 'Observation';
  const hasCare = kind === 'Observation' || kind === 'Treatment';
  const quantity = parseDecimal(quantityText);
  const canSubmit = kind && (!isWood || quantity) && (kind !== 'Other' || note.trim());

  const submit = () => {
    if (!kind) return;
    // Seuls les champs du type choisi partent : changer de type en cours de saisie n'envoie
    // pas de valeur restée dans un champ masqué.
    const withQuantity = isHarvest || isWood;
    save.mutate(
      {
        id: entry?.id,
        input: {
          kind,
          date,
          note: note.trim() || null,
          quantity: withQuantity ? quantity : null,
          quantityUnit: withQuantity && quantity ? (isWood ? 'Steres' : harvestUnit) : null,
          heightCm: hasHeight ? parseDecimal(heightText) : null,
          problem: hasCare ? problem.trim() || null : null,
          treatment: hasCare ? treatment.trim() || null : null,
          spaceId: target.spaceId,
          zoneId: target.zoneId,
          itemId: target.itemId,
        },
      },
      { onSuccess: leaveForm },
    );
  };

  const deleteEntry = async () => {
    if (!entry || !(await confirm('Supprimer cette intervention ?', 'Elle disparaîtra du journal.'))) return;
    remove.mutate(entry.id, { onSuccess: leaveForm, onError: (e) => notify("L'intervention n'a pas été supprimée", e.message) });
  };

  return (
    <FormScreen
      title={entry ? "Corriger l'intervention" : 'Noter une intervention'}
      submitLabel={entry ? 'Enregistrer les modifications' : "Noter l'intervention"}
      onSubmit={submit}
      loading={save.isPending}
      disabled={!canSubmit}
      error={save.error}
      dirty={changed}>
      {place ?? (target.label ? <FormTarget label={target.label} /> : null)}
      {space && (
        <ChipSelect
          label="Intervention"
          options={kinds.map((value) => ({ value, label: entryKinds[value].label }))}
          value={kind}
          onChange={setKind}
          error={fieldError(save.error, 'kind')}
        />
      )}
      <DateField label="Date" noFuture value={date} onChange={setDate} error={fieldError(save.error, 'date')} />

      {(isHarvest || isWood) && (
        <Field
          label={isWood ? 'Volume en stères' : 'Quantité récoltée'}
          value={quantityText}
          onChangeText={setQuantityText}
          keyboardType="decimal-pad"
          placeholder={isWood ? undefined : 'Optionnel'}
          error={fieldError(save.error, 'quantity')}
        />
      )}
      {isHarvest && (
        <ChipSelect
          label="Unité"
          options={harvestUnits.map((value) => ({ value, label: measureUnits[value].many }))}
          value={harvestUnit}
          onChange={setHarvestUnit}
          error={fieldError(save.error, 'quantityUnit')}
        />
      )}
      {hasHeight && (
        <Field
          label="Hauteur (cm)"
          value={heightText}
          onChangeText={setHeightText}
          keyboardType="number-pad"
          placeholder="Optionnel"
          error={fieldError(save.error, 'heightCm')}
        />
      )}
      {hasCare && (
        <>
          <Field
            label="Problème constaté"
            value={problem}
            onChangeText={setProblem}
            placeholder="Optionnel"
            maxLength={500}
            error={fieldError(save.error, 'problem')}
          />
          <Field
            label="Traitement appliqué"
            value={treatment}
            onChangeText={setTreatment}
            placeholder="Optionnel"
            maxLength={500}
            error={fieldError(save.error, 'treatment')}
          />
        </>
      )}
      <Field
        label="Note"
        value={note}
        onChangeText={setNote}
        placeholder={kind === 'Other' ? 'Obligatoire : ce qui a été fait' : 'Optionnel'}
        maxLength={1000}
        multiline
        error={fieldError(save.error, 'note')}
      />

      {entry && <Button title="Supprimer" icon="trash-outline" variant="danger" onPress={deleteEntry} loading={remove.isPending} />}
    </FormScreen>
  );
}
