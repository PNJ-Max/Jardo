import { act, fireEvent, screen } from '@testing-library/react-native';
import { useSegments } from 'expo-router';
import { AccessibilityInfo, Pressable, Text } from 'react-native';

import { useShowUndo } from '@/components/undo';

import { renderScreen } from '../../test/render';

function Done() {
  const show = useShowUndo();
  return (
    <Pressable onPress={() => show({ message: 'Noté au journal', onUndo: () => {} })}>
      <Text>Fait</Text>
    </Pressable>
  );
}

async function showUndo() {
  await renderScreen(<Done />);
  await fireEvent.press(screen.getByText('Fait'));
  expect(screen.getByText('Noté au journal')).toBeOnTheScreen();
}

const bar = () => screen.container.queryAll((node) => node.props.accessibilityLiveRegion === 'polite')[0];

async function wait(ms: number) {
  await act(async () => {
    jest.advanceTimersByTime(ms);
  });
}

beforeEach(() => {
  jest.useFakeTimers();
  jest.spyOn(AccessibilityInfo, 'isScreenReaderEnabled').mockResolvedValue(false);
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
  jest.mocked(useSegments).mockReturnValue(['(tabs)'] as never);
});

describe('message « Annuler »', () => {
  it('disparaît après 5 secondes', async () => {
    await showUndo();

    await wait(4900);
    expect(screen.getByText('Annuler')).toBeOnTheScreen();
    await wait(200);
    expect(screen.queryByText('Annuler')).not.toBeOnTheScreen();
  });

  it("laisse 20 secondes sous le lecteur d'écran, le temps d'atteindre le bouton", async () => {
    jest.mocked(AccessibilityInfo.isScreenReaderEnabled).mockResolvedValue(true);
    await showUndo();

    await wait(19000);
    expect(screen.getByText('Annuler')).toBeOnTheScreen();
    await wait(1100);
    expect(screen.queryByText('Annuler')).not.toBeOnTheScreen();
  });

  it("se pose au-dessus de la barre d'onglets, et au bas de l'écran ailleurs", async () => {
    await showUndo();
    expect(bar()).toHaveStyle({ bottom: 57 });

    jest.mocked(useSegments).mockReturnValue(['plant', '[id]'] as never);
    await fireEvent.press(screen.getByText('Fait'));
    expect(bar()).toHaveStyle({ bottom: 8 });
  });
});
