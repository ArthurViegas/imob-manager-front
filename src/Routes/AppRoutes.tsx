import { Outlet } from "react-router-dom";
import { Buildings, Factory, Users, User, CurrencyDollar, ChartLine, Kanban, CheckCircle, CirclesThree, FolderOpen, WhatsappLogo } from "@phosphor-icons/react";
import type { RouteType } from "./config";
import UsersManagement from "../App/pages/Management/Users";
import LeadDistribution from "../App/pages/Management/LeadDistribution";
import MainHome from "../App/pages/Home/MainHome";
import Companies from "../App/pages/Properties/Companies";
import Properties from "../App/pages/Properties/Properties";
import Customers from "../App/pages/Management/Customers";
import Commissions from "../App/pages/Commissions/Commissions";
import LeadsKanban from "../App/pages/Leads/LeadsKanban";
import LeadsManagement from "../App/pages/Management/Leads";
import SalesKanban from "../App/pages/Sales/SalesKanban";
import Drive from "../App/pages/Drive/Drive";
import SalesDashboardPage from "../App/pages/SalesDashboardPage";
import CampaignDashboardPage from "../App/pages/CampaignDashboardPage";
import WhatsAppInstances from "../App/pages/Management/WhatsAppInstances";
import EditarPerfil from "../App/pages/Profile/EditarPerfil";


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

    // ── Leads (routing parent, no sidebar entry) ──────────────────────────
    {
        path: "/leads",
        state: "leads",
        element: <Outlet />,
        child: [
            {
                path: "/leads/kanban",
                state: "leads.kanban",
                element: <LeadsKanban />,
                group: "IMÓVEIS & VENDAS",
                sidebarProps: {
                    displayText: "Pipeline de Leads",
                    icon: <Kanban size={20} weight="regular" />,
                },
            },
        ],
    },

    // ── Vendas (routing parent, no sidebar entry) ──────────────────────────
    {
        path: "/vendas",
        state: "vendas",
        element: <Outlet />,
        child: [
            {
                path: "/vendas/dashboard",
                state: "vendas.dashboard",
                element: <SalesDashboardPage />,
                group: "IMÓVEIS & VENDAS",
                sidebarProps: {
                    displayText: "Dashboard de Vendas",
                    icon: <ChartLine size={20} weight="regular" />,
                },
            },
            {
                path: "/vendas/kanban",
                state: "vendas.kanban",
                element: <SalesKanban />,
                group: "IMÓVEIS & VENDAS",
                sidebarProps: {
                    displayText: "Pipeline de Vendas",
                    icon: <CheckCircle size={20} weight="regular" />,
                },
            },
        ],
    },

    // ── Drive (routing parent, no sidebar entry) ──────────────────────────
    {
        path: "/drive",
        state: "drive",
        element: <Outlet />,
        child: [
            {
                path: "/drive/files",
                state: "drive.files",
                element: <Drive />,
                group: "DOCUMENTOS",
                sidebarProps: {
                    displayText: "Drive",
                    icon: <FolderOpen size={20} weight="regular" />,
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
            {
                path: "/administracao/campanhas",
                state: "administracao.campanhas",
                element: <CampaignDashboardPage />,
                group: "GESTÃO",
                adminOnly: true,
                sidebarProps: {
                    displayText: "Dashboard de Campanhas",
                    icon: <ChartLine size={20} weight="regular" />,
                },
            },
            {
                path: "/administracao/distribuicao-leads",
                state: "administracao.distribuicao-leads",
                element: <LeadDistribution />,
                group: "GESTÃO",
                adminOnly: true,
                sidebarProps: {
                    displayText: "Distribuição de Leads",
                    icon: <CirclesThree size={20} weight="regular" />,
                },
            },
            {
                path: "/administracao/leads",
                state: "administracao.leads",
                element: <LeadsManagement />,
                group: "GESTÃO",
                sidebarProps: {
                    displayText: "Leads",
                    icon: <FolderOpen size={20} weight="regular" />,
                },
            },
            {
                path: "/administracao/whatsapp",
                state: "administracao.whatsapp",
                element: <WhatsAppInstances />,
                group: "GESTÃO",
                adminOnly: true,
                sidebarProps: {
                    displayText: "WhatsApp",
                    icon: <WhatsappLogo size={20} weight="regular" />,
                },
            },
        ],
    },

    // ── Perfil (sem item no menu lateral, acessível pelo menu do usuário) ───────────────────────────────
    {
        path: "/editar-perfil",
        state: "perfil",
        element: <EditarPerfil />,
    },
];

export default AppRoutes;