import { Outlet } from "react-router-dom";
import { Buildings, Factory, Users, User, CurrencyDollar, ChartLine } from "@phosphor-icons/react";
import type { RouteType } from "./config";
import UsersManagement from "../App/pages/Management/Users";
import MainHome from "../App/pages/Home/MainHome";
import Companies from "../App/pages/Properties/Companies";
import Properties from "../App/pages/Properties/Properties";
import Customers from "../App/pages/Management/Customers";
import Commissions from "../App/pages/Commissions/Commissions";


const AppRoutes: RouteType[] = [
    // ── Dashboard (home index) ──────────────────────────────────────────
    {
        index: true,
        path: "/",
        element: <MainHome />,
        state: "home",
        group: "IMÓVEIS & VENDAS",
        sidebarProps: {
            displayText: "Dashboard",
            icon: <ChartLine size={20} weight="regular" />,
        },
    },

    // ── Imóveis (routing parent, no sidebar entry) ──────────────────────
    {
        path: "/imoveis",
        state: "imoveis",
        element: <Outlet />,
        child: [
            {
                path: "/imoveis/properties",
                state: "imoveis.properties",
                element: <Properties />,
                group: "IMÓVEIS & VENDAS",
                sidebarProps: {
                    displayText: "Empreendimentos",
                    icon: <Buildings size={20} weight="regular" />,
                },
            },
            {
                path: "/imoveis/companies",
                state: "imoveis.companies",
                element: <Companies />,
                group: "IMÓVEIS & VENDAS",
                sidebarProps: {
                    displayText: "Construtoras",
                    icon: <Factory size={20} weight="regular" />,
                },
            },
        ],
    },

    // ── Comissões (routing parent, no sidebar entry) ─────────────────────
    {
        path: "/comissoes",
        state: "comissoes",
        element: <Outlet />,
        child: [
            {
                path: "/comissoes/lista",
                state: "comissoes.lista",
                element: <Commissions />,
                group: "IMÓVEIS & VENDAS",
                sidebarProps: {
                    displayText: "Comissões",
                    icon: <CurrencyDollar size={20} weight="regular" />,
                },
            },
        ],
    },

    // ── Administração (routing parent, no sidebar entry) ─────────────────
    {
        path: "/administracao",
        state: "administracao",
        element: <Outlet />,
        child: [
            {
                path: "/administracao/customers",
                state: "administracao.customers",
                element: <Customers />,
                group: "GESTÃO",
                sidebarProps: {
                    displayText: "Clientes",
                    icon: <User size={20} weight="regular" />,
                },
            },
            {
                path: "/administracao/usuarios",
                state: "administracao.usuarios",
                element: <UsersManagement />,
                group: "GESTÃO",
                adminOnly: true,
                sidebarProps: {
                    displayText: "Usuários",
                    icon: <Users size={20} weight="regular" />,
                },
            },
        ],
    },
];

export default AppRoutes;