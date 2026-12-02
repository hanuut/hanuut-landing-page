import React from "react";
import styled from "styled-components";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  FaFacebook,
  FaInstagram,
  FaGooglePlay,
  FaWindows,
  FaEnvelope,
  FaTruck,
  FaRoute,
  FaApple,
  FaQuestionCircle,
  FaCar,
} from "react-icons/fa";

import logoAr from "../assets/logo_ar.webp";
import logoEn from "../assets/logo_en.webp";
import abridWordmarkDark from "../assets/brand/abrid-wordmark-small-dark.png";
import * as siteScope from "../config/siteScope";

// --- STYLED COMPONENTS (No changes here) ---
const FooterWrapper = styled.footer`
  background-color: #09090b;
  color: #f4f4f5;
  padding: 4rem 0 2rem 0;
  width: 100%;
  border-top: 1px solid #27272a;
  direction: ${(props) => (props.isArabic ? "rtl" : "ltr")};
  font-family: "Tajawal", sans-serif;
`;

const Container = styled.div`
  max-width: 1200px;
  width: 90%;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 3rem;
`;

// --- GRID FIX: Update to 5 columns for the new Tawsila section ---
const TopSection = styled.div`
  display: grid;
  grid-template-columns: ${(props) =>
    props.$activeOnly ? "2fr 1fr 1fr" : "2fr 1fr 1fr 1fr 1fr"};
  gap: 2.5rem;
  @media (max-width: 1024px) {
    grid-template-columns: repeat(3, 1fr);
  }
  @media (max-width: 768px) {
    grid-template-columns: 1fr 1fr;
  }
  @media (max-width: 600px) {
    grid-template-columns: 1fr;
    gap: 3rem;
  }
`;

const Column = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
`;
const LogoImage = styled.img`
  height: 40px;
  width: auto;
  margin-bottom: 0.5rem;
`;
const ColumnTitle = styled.h3`
  font-size: 1.1rem;
  font-weight: 700;
  color: #ffffff;
  margin: 0;
`;
const LinkList = styled.div`
  display: flex;
  flex-direction: column;
  gap: 0.8rem;
`;

const linkStyles = `
  color: #A1A1AA; text-decoration: none; font-size: 0.95rem; transition: all 0.2s ease;
  display: flex; align-items: center; gap: 8px;
  &:hover { 
    color: #F07A48; 
    transform: translateX(${(props) => (props.$isArabic ? "-5px" : "5px")}); 
  }
`;

const StyledLink = styled(Link)`
  ${linkStyles}
`;
const ExternalLink = styled.a`
  ${linkStyles}
`;

const ContactItem = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  color: #a1a1aa;
  font-size: 0.9rem;
  svg {
    color: #f07a48;
  }
`;
const SocialRow = styled.div`
  display: flex;
  gap: 1rem;
  margin-top: 1rem;
`;
const SocialIcon = styled.a`
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: rgba(255, 255, 255, 0.05);
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
  transition: all 0.3s ease;
  font-size: 1.2rem;
  &:hover {
    background-color: #f07a48;
    transform: translateY(-3px);
  }
`;
const BottomSection = styled.div`
  border-top: 1px solid #27272a;
  padding-top: 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
  @media (max-width: 600px) {
    flex-direction: column;
    text-align: center;
  }
`;
const CopyrightText = styled.p`
  color: #71717a;
  font-size: 0.85rem;
  margin: 0;
`;

const SeoDirectoryLinks = styled.div`
  display: flex;
  flex-wrap: wrap;
  gap: 1.5rem;
  justify-content: center;
  padding: 2rem 0;
  border-top: 1px solid rgba(255, 255, 255, 0.05);
  margin-top: 1rem;

  a {
    color: #71717a;
    font-size: 0.85rem;
    text-decoration: none;
    transition: color 0.2s;

    &:hover {
      color: #f07a48;
    }
  }
`;

// --- UPDATED FOOTER COMPONENT ---

const Footer = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";
  const currentLogo = siteScope.ENABLE_LEGACY_ECOSYSTEM
    ? isArabic
      ? logoAr
      : logoEn
    : abridWordmarkDark;

  const links = {
    customerApp: process.env.REACT_APP_HANUUT_CUSTOMER_DOWNLOAD_LINK || "#",
    abridhApp: process.env.REACT_APP_TAWSILA_DOWNLOAD_LINK || "#",
    partnerWindows:
      process.env.REACT_APP_WINDOWS_MY_HANUUT_DOWNLOAD_LINK || "#",
    facebook: process.env.REACT_APP_FACBOOK_SOCIAL_MEDIA || "#",
    instagram: process.env.REACT_APP_INSTAGRAM_SOCIAL_MEDIA || "#",
    email: "contact@hanuut.com",
    phone: "0557713440",
  };

  return (
    // --- 1. LANGUAGE BUG FIX: Added 'key' prop to force re-render on language change ---
    <FooterWrapper
      dir={isArabic ? "rtl" : "ltr"}
      key={`footer-${i18n.language}`}
    >
      <Container>
        <TopSection $activeOnly={!siteScope.ENABLE_LEGACY_ECOSYSTEM}>
          {/* Column 1: Main Info (No changes) */}
          <Column>
            <Link to="/">
              <LogoImage
                src={currentLogo}
                alt={siteScope.ENABLE_LEGACY_ECOSYSTEM ? "Hanuut Logo" : "Abrid Logo"}
              />
            </Link>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.8rem",
              }}
            >
              <ContactItem>
                <FaEnvelope /> {links.email}
              </ContactItem>
              <ContactItem>{`Rue Ahmed Ben Abderezzak, Arris centre`}</ContactItem>
            </div>
            <SocialRow>
              <SocialIcon href={links.facebook} target="_blank">
                <FaFacebook />
              </SocialIcon>
              <SocialIcon href={links.instagram} target="_blank">
                <FaInstagram />
              </SocialIcon>
            </SocialRow>
          </Column>

          {siteScope.ENABLE_LEGACY_ECOSYSTEM && (
            <Column>
              <ColumnTitle>{t("footer.col_customers")}</ColumnTitle>
              <LinkList>
                <StyledLink to="/esuuq" $isArabic={isArabic}>
                  {t("nav_esuuq")}
                </StyledLink>
                <StyledLink to="/track" $isArabic={isArabic}>
                  <FaTruck size={14} /> {t("navTrack")}
                </StyledLink>
                <ExternalLink
                  href={links.customerApp}
                  target="_blank"
                  $isArabic={isArabic}
                >
                  <FaGooglePlay size={14} /> eSUUQ (Android)
                </ExternalLink>
                <ExternalLink
                  href="https://apps.apple.com/dz/app/esuuq/id6752300426?l=fr-FR"
                  target="_blank"
                  $isArabic={isArabic}
                >
                  <FaApple size={14} /> eSUUQ (iOS)
                </ExternalLink>
              </LinkList>
            </Column>
          )}

          {/* Column 3: Abridh */}
          <Column>
            <ColumnTitle>{t("nav_abridh_beta", "Abrid Mobilité")}</ColumnTitle>
            <LinkList>
              <StyledLink to="/abridh" $isArabic={isArabic}>
                <FaRoute size={14} /> {t("tawsila_btn_ride", "Télécharger l'application Abrid")}
              </StyledLink>
              <StyledLink to="/abridh/drive" $isArabic={isArabic}>
                <FaCar size={14} /> {t("tawsila_btn_drive", isArabic ? "كن كابتن مع أبريذ" : "Devenir Capitaine Abrid")}
              </StyledLink>
              <ExternalLink
                href={links.abridhApp}
                target="_blank"
                $isArabic={isArabic}
              >
                <FaGooglePlay size={14} /> Abrid (Android)
              </ExternalLink>
              <ExternalLink
                href="https://apps.apple.com/dz/app/abridh/id6760981883"
                target="_blank"
                $isArabic={isArabic}
              >
                <FaApple size={14} /> Abrid (iOS)
              </ExternalLink>
            </LinkList>
          </Column>

          {siteScope.ENABLE_LEGACY_ECOSYSTEM && (
            <Column>
              <ColumnTitle>{t("footer.col_partners")}</ColumnTitle>
              <LinkList>
                <StyledLink to="/partners" $isArabic={isArabic}>
                  {t("footer.link_my_hanuut")}
                </StyledLink>
                <StyledLink to="/partners/onboarding" $isArabic={isArabic}>
                  {t("footer.link_join")}
                </StyledLink>
                <ExternalLink
                  href={links.partnerWindows}
                  target="_blank"
                  $isArabic={isArabic}
                >
                  <FaWindows size={14} /> My Hanuut (Windows)
                </ExternalLink>
                <ExternalLink
                  href={process.env.REACT_APP_MY_HANUUT_DOWNLOAD_LINK_GOOGLE_PLAY}
                  target="_blank"
                  $isArabic={isArabic}
                >
                  <FaGooglePlay size={14} /> My Hanuut (Android)
                </ExternalLink>
                <ExternalLink
                  href="https://apps.apple.com/us/app/my-hanuut/id6762234117"
                  target="_blank"
                  $isArabic={isArabic}
                >
                  <FaApple size={14} /> My Hanuut (iOS)
                </ExternalLink>
              </LinkList>
            </Column>
          )}

          {/* Column 5: Legal & Support (Added Support Link) */}
          <Column>
            <ColumnTitle>{t("footer.col_legal")}</ColumnTitle>
            <LinkList>
              {siteScope.ENABLE_CAREERS && (
                <StyledLink to="/careers" $isArabic={isArabic}>
                  {t("footer.link_careers", "Careers / Recrutement")}
                </StyledLink>
              )}
              {/* <StyledLink to="/blog" $isArabic={isArabic}>{t("footer.link_blog")}</StyledLink> */}
              <StyledLink to="/support" $isArabic={isArabic}>
                <FaQuestionCircle size={14} /> {t("support_title", "Support")}
              </StyledLink>
              <StyledLink to="/privacy" $isArabic={isArabic}>
                {t("footer.link_privacy")}
              </StyledLink>
              <StyledLink to="/terms_and_conditions" $isArabic={isArabic}>
                {t("footer.link_terms")}
              </StyledLink>
              <StyledLink to="/delete_account" $isArabic={isArabic}>
                {t("delete_account_title", "Supprimer mon compte")}
              </StyledLink>
            </LinkList>
          </Column>
        </TopSection>
        {siteScope.ENABLE_LEGACY_ECOSYSTEM && (
          <SeoDirectoryLinks>
            <span
              style={{ color: "#fff", fontWeight: "bold", fontSize: "0.85rem" }}
            >
              {t("footer_explore")}:
            </span>
            <Link to="/explore/food/alger">
              {t("restaurants")} {t("algiers")}
            </Link>
            <Link to="/explore/grocery/oran">
              {t("supermarkets")} {t("oran")}
            </Link>
            <Link to="/explore/food/batna">
              {t("restaurants")} {t("batna")}
            </Link>
            <Link to="/explore/grocery/bejaia">
              {t("supermarkets")} {t("bejaia")}
            </Link>
            <Link to="/explore/global/alger">E-commerce {t("algiers")}</Link>
          </SeoDirectoryLinks>
        )}

        <BottomSection>
          <CopyrightText>{t("footer.copyright")}</CopyrightText>
          <CopyrightText>Made with 💚 in Algeria</CopyrightText>
        </BottomSection>
      </Container>
    </FooterWrapper>
  );
};

export default Footer;
