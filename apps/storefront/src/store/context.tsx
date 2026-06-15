import { createContext, useContext, type ReactNode } from "react";
import { GamesStore } from "./GamesStore";

type Stores = {
  gamesStore: GamesStore;
};

const stores: Stores = {
  gamesStore: new GamesStore(),
};

const StoresContext = createContext<Stores>(stores);

export function StoresProvider({ children }: { children: ReactNode }) {
  return (
    <StoresContext.Provider value={stores}>{children}</StoresContext.Provider>
  );
}

/** Доступ к store из любого компонента без проброса через props. */
export function useStores(): Stores {
  return useContext(StoresContext);
}
