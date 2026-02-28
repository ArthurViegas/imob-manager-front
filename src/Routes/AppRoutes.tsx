import { Outlet } from "react-router-dom";
import NoteAddIcon from '@mui/icons-material/NoteAdd';
import GroupIcon from '@mui/icons-material/Group';
import BusinessIcon from '@mui/icons-material/Business';
import ConstructionIcon from '@mui/icons-material/Construction';
import type { RouteType } from "./config";
import UsersManagement from "../App/pages/Management/Users";
import MainHome from "../App/pages/Home/MainHome";
import Companies from "../App/pages/Properties/Companies";
import ApartmentIcon from '@mui/icons-material/Apartment';
import Properties from "../App/pages/Properties/Properties";
import PersonIcon from '@mui/icons-material/Person';
import Customers from "../App/pages/Management/Customers";
import MonetizationOnIcon from '@mui/icons-material/MonetizationOn';
import Commissions from "../App/pages/Commissions/Commissions";


function retornoArray() {

    //Verificar se token e valido
    //verifyToken();

    const appRoutesV2: RouteType[] = [];

    appRoutesV2.push({
        index: true,
        element: <MainHome />,
        state: "home"
    });

    // ADMINISTRACAO
    const appRoutesAdministracao: RouteType[] = [];

    appRoutesAdministracao.push({
        path: "/administracao",
        state: "administracao",
        element: <Outlet />,
        sidebarProps: {
            displayText: "Administração",
            icon: <ConstructionIcon />
        }, child: []
    });

    // SUB MENUS
    const chAdministracao: RouteType[] = [];

    chAdministracao.push({
        path: "/administracao/usuarios",
        state: "administracao.usuarios",
        element: <UsersManagement />,
        sidebarProps: {
            displayText: "Usuários",
            icon: <GroupIcon />
        }
    });

    chAdministracao.push({
        path: "/administracao/customers",
        state: "administracao.customers",
        element: <Customers />,
        sidebarProps: {
            displayText: "Clientes",
            icon: <PersonIcon />
        }
    });

    // IMOVEIS
    const chImoveis: RouteType[] = [];
    const appRoutesImoveis: RouteType[] = [];

    appRoutesImoveis.push({
        path: "/imoveis",
        state: "imoveis",
        element: <Outlet />,
        sidebarProps: {
            displayText: "Imoveis",
            icon: <ConstructionIcon />
        }, child: []
    });

    chImoveis.push({
        path: "/imoveis/companies",
        state: "imoveis.companies",
        element: <Companies />,
        sidebarProps: {
            displayText: "Construtoras",
            icon: <BusinessIcon />
        }
    });

    chImoveis.push({
        path: "/imoveis/properties",
        state: "imoveis.properties",
        element: <Properties />,
        sidebarProps: {
            displayText: "Empreendimentos",
            icon: <ApartmentIcon />
        }
    });

    // MENU DE COMISSÕES
    const appRoutesComissoes: RouteType[] = [];
    appRoutesComissoes.push({
        path: "/comissoes",
        state: "comissoes",
        element: <Outlet />,
        sidebarProps: {
            displayText: "Comissões",
            icon: <MonetizationOnIcon />
        }, child: []
    });

    // SUBMENU DE COMISSÕES
    const chComissoes: RouteType[] = [];
    chComissoes.push({
        path: "/comissoes/lista",
        state: "comissoes.lista",
        element: <Commissions />,
        sidebarProps: {
            displayText: "Lançamento de Comissões",
            icon: <MonetizationOnIcon />
        }
    });
    for (let i = 0; i < chComissoes.length; i++) {
        appRoutesComissoes[0].child?.push(chComissoes[i]);
    }


    for (let i = 0; i < chAdministracao.length; i++) {
        appRoutesAdministracao[0].child?.push(chAdministracao[i]);
    }

    for (let i = 0; i < chImoveis.length; i++) {
        appRoutesImoveis[0].child?.push(chImoveis[i]);
    }

    appRoutesV2.push(appRoutesAdministracao[0]);
    appRoutesV2.push(appRoutesImoveis[0]);
    appRoutesV2.push(appRoutesComissoes[0]);

    return appRoutesV2;
}

const AppRoutes: RouteType[] = retornoArray();

export default AppRoutes;