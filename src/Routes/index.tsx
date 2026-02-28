import type { ReactNode } from "react";
import { Route } from "react-router-dom";
import PageWrapper from "../App/layout/PageWrapper";
import appRoutes from "./AppRoutes";
import type { RouteType } from "./config";

const generateRoute = (routes: RouteType[]): ReactNode => {
  return routes.map((route, index) => (
    route.index ? (
      <Route
        index
        path={route.path}
        element={
          <PageWrapper state={route.state}>
            {route.element}
          </PageWrapper>
        }
        key={index}
      />
    ) : (
      <Route
        path={route.path}
        element={
          <PageWrapper state={route.child ? undefined : route.state}>
            {route.element}
          </PageWrapper>
        }
        key={index}
      >
        {route.child && generateRoute(route.child)}
      </Route>
    )
  ));
};

export const routes: ReactNode = generateRoute(appRoutes);