import { Outlet } from "react-router-dom";
import { Buildings, Factory, Users, CurrencyDollar, ChartLine, Kanban, CheckCircle, CirclesThree, FolderOpen, WhatsappLogo, Plug, Warning, MapPin } from "@phosphor-icons/react";
import type { RouteType } from "./config";
import UsersManagement from "../App/pages/Management/Users";
import LeadDistribution from "../App/pages/Management/LeadDistribution";
import MainHome from "../App/pages/Home/MainHome";
import Companies from "../App/pages/Properties/Companies";
import Properties from "../App/pages/Properties/Properties";
import Commissions from "../App/pages/Commissions/Commissions";
import LeadsKanban from "../App/pages/Leads/LeadsKanban";
import LeadsManagement from "../App/pages/Management/Leads";
import LeadPdv from "../App/pages/Management/LeadPdv";
import SalesKanban from "../App/pages/Sales/SalesKanban";
import Drive from "../App/pages/Drive/Drive";
import SalesDashboardPage from "../App/pages/SalesDashboardPage";
import CampaignDashboardPage from "../App/pages/CampaignDashboardPage";
import WhatsAppInstances from "../App/pages/Management/WhatsAppInstances";
import Integration from "../App/pages/Management/Integration";
import IntegrationLeadLogs from "../App/pages/Management/IntegrationLeadLogs";
import RegionSettings from "../App/pages/Management/RegionSettings";
import EditarPerfil from "../App/pages/Profile/EditarPerfil";


const AppRoutes: RouteType[] = [
    // ── Pipeline de Leads ──────────────────────────────────────────────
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

    // ── Pipeline de Vendas ─────────────────────────────────────────────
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

    // ── Comissões ────────────────────────────────────────────────────────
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

    // ── Construtoras ─────────────────────────────────────────────────────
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

    // ── Empreendimentos ──────────────────────────────────────────────────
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

    // ── Dashboards ───────────────────────────────────────────────────────
    {
        index: true,
        path: "/",
        element: <MainHome />,
        state: "home",
        group: "DASHBOARDS",
        sidebarProps: {
            displayText: "Dashboard Analítico",
            icon: <ChartLine size={20} weight="regular" />,
        },
    },
    {
        path: "/vendas/dashboard",
        state: "vendas.dashboard",
        element: <SalesDashboardPage />,
        group: "DASHBOARDS",
        sidebarProps: {
            displayText: "Dashboard Vendas",
            icon: <ChartLine size={20} weight="regular" />,
        },
    },
    {
        path: "/administracao/campanhas",
        state: "administracao.campanhas",
        element: <CampaignDashboardPage />,
        group: "DASHBOARDS",
        sidebarProps: {
            displayText: "Dashboard Campanhas",
            icon: <ChartLine size={20} weight="regular" />,
        },
    },

    // ── Drive ────────────────────────────────────────────────────────────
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

    // ── PDV de Leads ───────────────────────────────────────────────────
    {
        path: "/leads/pdv",
        state: "leads.pdv",
        element: <LeadPdv />,
        group: "GESTÃO",
        sidebarProps: {
            displayText: "PDV de Leads",
            icon: <FolderOpen size={20} weight="regular" />,
        },
    },

    // ── Administração (routing parent, no sidebar entry) ─────────────────
    {
        path: "/administracao",
        state: "administracao",
        element: <Outlet />,
        child: [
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
                path: "/administracao/whatsapp",
                state: "administracao.whatsapp",
                element: <WhatsAppInstances />,
                group: "INTEGRAÇÕES",
                adminOnly: true,
                sidebarProps: {
                    displayText: "WhatsApp",
                    icon: <WhatsappLogo size={20} weight="regular" />,
                },
            },

            {
                path: "/administracao/integracao",
                state: "administracao.integracao",
                element: <Integration />,
                group: "INTEGRAÇÕES",
                sidebarProps: {
                    displayText: "Integração Leads",
                    icon: <Plug size={20} weight="regular" />,
                },
            },
            {
                path: "/administracao/integracoes/logs",
                state: "administracao.integracoes.logs",
                element: <IntegrationLeadLogs />,
                group: "INTEGRAÇÕES",
                adminOnly: true,
                sidebarProps: {
                    displayText: "Logs de Integração",
                    icon: <Warning size={20} weight="regular" />,
                },
            },
            {
                path: "/administracao/regiao",
                state: "administracao.regiao",
                element: <RegionSettings />,
                group: "GESTÃO",
                adminOnly: true,
                strictAdminOnly: true,
                sidebarProps: {
                    displayText: "Grupo / Região",
                    icon: <MapPin size={20} weight="regular" />,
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
