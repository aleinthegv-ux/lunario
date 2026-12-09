import { useState } from 'react';
import { Canvas } from './components/Canvas';
import { Drawer } from './components/Drawer';
import { Inspector } from './components/Inspector';
import { I18nProvider } from './i18n';
import { StoreProvider, useStore } from './state/store';

function AtelierWorkspace() {
  const { state } = useStore();
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  return (
    <I18nProvider lang={state.lang}>
      <div
        className={`atelier-shell ${state.inspect ? 'is-inspecting' : ''}`}
        data-pairing={state.pairing}
      >
        <div
          className={`drawer-backdrop ${mobileDrawerOpen ? 'is-open' : ''}`}
          aria-hidden="true"
          onClick={() => setMobileDrawerOpen(false)}
        />
        <Drawer
          openMobile={mobileDrawerOpen}
          onCloseMobile={() => setMobileDrawerOpen(false)}
        />
        <Canvas onOpenMobileDrawer={() => setMobileDrawerOpen(true)} />
        <Inspector />
      </div>
    </I18nProvider>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AtelierWorkspace />
    </StoreProvider>
  );
}
