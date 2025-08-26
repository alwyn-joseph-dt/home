import { Box, Menu, Typography, useTheme } from '@mui/material';
import React from 'react';
import { Link } from 'react-router-dom';
import { ROUTES } from '../../../utility/constant';
import { store } from '../../../store/store';
interface Setting {
  label: string;
  value: string;
  link?: string
}
const finances: Setting[] = [{
  label: "Finance-Billing",
  value: "finance_billing",
  navigate: ROUTES.FINANCE
},
{
  label: "Reports",
  value: "reports",
  navigate: ROUTES.REPORTS
}]
const settings: HomeMenu[] = [
  {
    label: "Approval Workflow",
    value: "approval_workflow",
    link: ROUTES.APPROVALWORKFLOW
  },
  {
    label: "Travel Policy",
    value: "travel_policy",
    navigate: ROUTES.TRAVEL_POLICY
  },
  {
    label: "Organisations",
    value: "organisations",
    navigate: ROUTES.ORGANISATIONS

  }, {
    label: "Tags",
    value: "tags",
    navigate: ROUTES.TAGS
  }, {
    label: "Market Place",
    value: "market_place",
    navigate: ROUTES.MARKET_PLACE

  }, {
    label: "Whitelabel Settings",
    value: "whitelabel_settings",
    navigate: ROUTES.WHITELABEL_SETTINGS
  }, {
    label: "Roles & Permissions",
    value: "roles_permissions",
    navigate: ROUTES.ROLES
  }
];

const routesUrl = {
  offers: "http://mbiz-jett-ui-offer-lb-1935043171.ap-south-1.elb.amazonaws.com/offer",
  vouchers:"http://mbiz-jett-ui-voucher-lb-1138335908.ap-south-1.elb.amazonaws.com/voucher",
  tags:"http://mbiz-jett-ui-tags-lb-1138335908.ap-south-1.elb.amazonaws.com/tags",
  offline: "http://mbiz-jett-ui-offline-lb-1682081796.ap-south-1.elb.amazonaws.com/offline",
  organization: "http://mbiz-jett-ui-org-lb-604720404.ap-south-1.elb.amazonaws.com/organizations",
  budget:"http://mbiz-jett-ui-budget-lb-2049110305.ap-south-1.elb.amazonaws.com/budget",
  awf:"http://10.11.1.205/approval-workflow",
  trips:"http://mbiz-jett-ui-trips-lb-678056822.ap-south-1.elb.amazonaws.com/trips",
  policies: {
    travel: "http://mbiz-jett-ui-policies-lb-73112153.ap-south-1.elb.amazonaws.com/pricing-policy",
    pricing: "http://mbiz-jett-ui-policies-lb-73112153.ap-south-1.elb.amazonaws.com/travel-policy"
  }
}
const HubDropdown = ({ openHub, handleCloseHubMenu, handleOpenHubMenu, data }: { openHub: HTMLElement | null, handleCloseHubMenu: () => void, handleOpenHubMenu: (event: React.MouseEvent<HTMLElement>) => void, data: any }) => {

  const subMenu = data?.Response?.Pages?.find((page: any) => page.Name === "Hub")?.Sections?.find((section: any) => section.Category === "SubMenu")?.Menus || []
  const theme = useTheme();

  const getUrlWithAuthToken = (url:string)=>{
   const token = store.getState()?.loginSlice?.authShareToken
    return `${url}?auth=${token}`
  }

  return (
    <Menu
      sx={{ mt: "45px", maxWidth: 1280, mx: "auto", }}
      id="menu-appbar"
      anchorEl={openHub}
      disableScrollLock
      anchorOrigin={{
        vertical: "top",
        horizontal: "left",
      }}
      transformOrigin={{
        vertical: "top",
        horizontal: "left",
      }}
      open={Boolean(openHub)}
      onClose={handleCloseHubMenu}
      slotProps={{
        paper: {
          sx: {
            width: "530px",
            height: "276px",
            borderRadius: "4px",
            border: `0.5px solid ${theme.palette.customColors?.lightGray[12]}`,
            left: "260px !important"
          },
        }
      }}>
      <Box sx={{ display: "flex", flexDirection: "row", margin: "1rem" }}>
        {subMenu.map((menu, index) => {
          const isLast = index === subMenu.length - 1;

          const renderSubItems = () => {

            if (menu.MenuId === "FINANCE & ANALYTICS") {
              return data?.Response?.Pages?.find((page: any) => page.Name === "FINANCE_ANALYTICS")?.Sections?.find((section: any) => section.Category === "SubMenu")?.Menus?.map((finance, idx) => (
                <Link to={finance.MenuId == 'Offers' ? getUrlWithAuthToken(routesUrl.offers) : finance?.MenuId == "Budget" ? getUrlWithAuthToken(routesUrl.budget) : ""} key={`setting-${idx}`
                }> <Typography
                  key={`finance-${idx}`}
                  color={theme.palette.customColors?.grey[9]}
                  fontSize="12px"
                  fontFamily="Poppins"
                  fontWeight="400"
                  lineHeight="18px"
                  marginLeft="1rem"
                  marginTop="0.5rem"
                >
                    {finance.MenuId}
                  </Typography></Link>
              ));
            }

            if (menu.MenuId === "SETTINGS") {
              return data?.Response?.Pages?.find((page: any) => page.Name === "SETTINGS")?.Sections?.find((section: any) => section.Category === "SubMenu")?.Menus?.map((setting, idx) => (
                <Link to={setting.MenuId == 'Approval Workflow' ? routesUrl.awf : setting.MenuId == 'Travel Policy' ? routesUrl.policies.travel : setting.MenuId === "Organization Onboarding" ? getUrlWithAuthToken(routesUrl.organizations) : setting.MenuId == 'Tags' ? getUrlWithAuthToken(routesUrl.tags) : setting.MenuId == 'Vouchers' ? ROUTES.VOUCHER : setting.MenuId ==='Pricing Policy' ? ROUTES.PRICING_POLICY : ""} key={`setting-${idx}`
                }> <Typography
                  color={theme.palette.customColors?.grey[9]}
                  fontSize="12px"
                  fontFamily="Poppins"
                  fontWeight="400"
                  lineHeight="18px"
                  marginLeft="1rem"
                  marginTop="0.5rem"

                >
                    {setting.MenuId}
                  </Typography>
                </Link>
              ));
            }

            return null;
          };

          return (
            <Box
              key={menu.MenuId}
              sx={{
                flex: 1,
                borderRight: !isLast
                  ? `0.5px solid ${theme.palette.customColors?.white[13]}`
                  : "none",
              }}
            >
              <Typography
                color={theme.palette.customColors?.black[3]}
                fontSize="12px"
                fontFamily="Poppins"
                fontWeight="500"
                lineHeight="18px"
                marginLeft="1rem"
              >
                <span
                  style={{
                    textUnderlineOffset: "4px",
                    textDecoration: "underline",
                    textDecorationColor:
                      theme.palette.customColors?.yellow[10],
                    textDecorationThickness: "1px",
                  }}
                >
                  {menu.MenuId.slice(0, 2)}
                </span>
                {menu.MenuId.slice(2)}
              </Typography>
              {renderSubItems()}
            </Box>
          );
        })}
      </Box>

    </Menu >
  );
};

export default HubDropdown;