import React, { useState } from "react";
import styled from "styled-components";
import { useTranslation } from "react-i18next";
import Seo from "../components/Seo";

const Section = styled.section`
  min-height: ${(props) => `calc(100vh - ${props.theme.navHeight})`};
  background-color: ${(props) => props.theme.body};
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 3rem 0;
`;

const Container = styled.div`
  direction: ${(props) => (props.isArabic ? "rtl" : "ltr")};
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 90%;
`;

const Title = styled.h1`
  font-size: ${(props) => props.theme.fontLargest};
  margin-bottom: 20px;
  text-align: center;
`;

const Form = styled.form`
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  width: 100%;
  max-width: 40%;
  @media (max-width: 768px) {
    max-width: 90%;
  }
`;

const InputWrapper = styled.div`
  width: 100%;
  display: flex;
  flex-direction: column;
  margin-bottom: 20px;
`;

const Label = styled.label`
  font-size: ${(props) => props.theme.fontlg};
  margin-bottom: 5px;
`;

const Input = styled.input`
  padding: 10px;
  border-radius: 5px;
  border: 1px solid #ccc;
  font-size: ${(props) => props.theme.fontxl};
`;

const Select = styled.select`
  padding: 10px;
  border-radius: 5px;
  border: 1px solid #ccc;
  font-size: ${(props) => props.theme.fontlg};
`;

const TextArea = styled.textarea`
  padding: 10px;
  border-radius: 5px;
  border: 1px solid #ccc;
  font-size: ${(props) => props.theme.fontxl};
`;

const Choice = styled.label`
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 8px 0;
`;

const Checkbox = styled.input`
  margin: 0;
`;

const Button = styled.button`
  margin-top: 10px;
  background-color: ${(props) => props.theme.primaryColor};
  color: #fff;
  border: none;
  border-radius: 5px;
  padding: ${(props) => props.theme.actionButtonPadding};
  font-size: ${(props) => props.theme.fontxl};
  cursor: pointer;
  &:disabled {
    opacity: 0.65;
    cursor: wait;
  }
`;

const Banner = styled.div`
  width: 100%;
  max-width: 40%;
  box-sizing: border-box;
  margin: 16px 0;
  padding: 14px 18px;
  border-radius: 10px;
  text-align: center;
  font-weight: 700;
  background: ${(props) => (props.$error ? "#fde8e8" : "#e7f7ef")};
  color: ${(props) => (props.$error ? "#9f1d1d" : "#16683f")};
  border: 1px solid ${(props) => (props.$error ? "#efb3b3" : "#9ed8bc")};
  @media (max-width: 768px) {
    max-width: 90%;
  }
`;

const Disclosure = styled.div`
  width: 100%;
  max-width: 40%;
  margin: 20px 0;
  padding: 16px 18px;
  border: 1px solid #d4d4d8;
  border-radius: 10px;
  line-height: 1.6;
  direction: ${(props) => (props.isArabic ? "rtl" : "ltr")};
  @media (max-width: 768px) {
    max-width: 90%;
  }
`;

const DeleteAccountPage = () => {
  const { t, i18n } = useTranslation();
  const isArabic = i18n.language === "ar";
  const [fullName, setFullName] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [reason, setReason] = useState("");
  const [reasonDescription, setReasonDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteDataOnly, setDeleteDataOnly] = useState(false);
  const [deleteAccountWithData, setDeleteAccountWithData] = useState(false);
  const [submitStatus, setSubmitStatus] = useState("idle");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitStatus("idle");

    if (!fullName.trim() || !phoneNumber.trim()) {
      setSubmitStatus("validation");
      return;
    }
    if (!deleteDataOnly && !deleteAccountWithData) {
      setSubmitStatus("validation");
      return;
    }

    setIsSubmitting(true);
    const data = {
      fullName: fullName.trim(),
      phoneNumber: phoneNumber.trim(),
      // DEC-025: never collect passwords. BE-LOCK-01 compatibility placeholder
      // until the backend makes password optional.
      password: "NOT_COLLECTED_PER_DEC025",
      reason,
      reasonDescription,
      deleteDataOnly,
      deleteAccountWithData,
    };
    const prodUrl = process.env.REACT_APP_API_PROD_URL;

    try {
      const response = await fetch(`${prodUrl}/deleteRequest`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        throw new Error("Delete request failed");
      }

      setSubmitStatus("success");
      setFullName("");
      setPhoneNumber("");
      setReason("");
      setReasonDescription("");
      setDeleteDataOnly(false);
      setDeleteAccountWithData(false);
    } catch (error) {
      console.error("Error sending account deletion request:", error);
      setSubmitStatus("error");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Section>
      <Seo
        title={`${t("detleteAccountTitle")} | Abrid`}
        description={t("delete_account_seo_description")}
        url="https://hanuut.com/delete_account"
      />
      <Container isArabic={isArabic}>
        <Title>{t("detleteAccountTitle")}</Title>

        {submitStatus === "success" && (
          <Banner>{t("delete_account_success")}</Banner>
        )}
        {submitStatus === "error" && (
          <Banner $error>{t("delete_account_error")}</Banner>
        )}
        {submitStatus === "validation" && (
          <Banner $error>{t("delete_account_validation")}</Banner>
        )}

        <Disclosure isArabic={isArabic}>
          <strong>{t("delete_account_disclosure_title")}</strong>
          <p>{t("delete_account_disclosure_data")}</p>
          <p>{t("delete_account_disclosure_retention")}</p>
        </Disclosure>

        <Form onSubmit={handleSubmit}>
          <InputWrapper>
            <Label htmlFor="fullName">{t("deleteAccountFullName")}</Label>
            <Input
              type="text"
              id="fullName"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              required
            />
          </InputWrapper>
          <InputWrapper>
            <Label htmlFor="phoneNumber">{t("deleteAccountPhone")}</Label>
            <Input
              type="tel"
              id="phoneNumber"
              value={phoneNumber}
              onChange={(event) => setPhoneNumber(event.target.value)}
              required
              dir="ltr"
            />
          </InputWrapper>
          <InputWrapper>
            <Label htmlFor="reason">{t("deleteAccountReason")}</Label>
            <Select
              id="reason"
              value={reason}
              onChange={(event) => {
                setReason(event.target.value);
                setReasonDescription("");
              }}
            >
              <option value="" disabled>{t("deleteAccountReasonHeader")}</option>
              <option value="No longer need the account">{t("reasonNoLongerNeedAccount")}</option>
              <option value="Privacy concerns">{t("reasonPrivacy")}</option>
              <option value="Not satisfied with the service">{t("deleteAccountNotSatisfied")}</option>
              <option value="Other">{t("deleteAccountreasonOther")}</option>
            </Select>
          </InputWrapper>
          {reason === "Other" && (
            <InputWrapper>
              <Label htmlFor="reasonDescription">{t("deleteAccountOtherReasonsDescription")}</Label>
              <TextArea
                id="reasonDescription"
                value={reasonDescription}
                onChange={(event) => setReasonDescription(event.target.value)}
              />
            </InputWrapper>
          )}
          <Choice>
            <Checkbox
              type="checkbox"
              checked={deleteDataOnly}
              onChange={(event) => {
                setDeleteDataOnly(event.target.checked);
                if (event.target.checked) setDeleteAccountWithData(false);
              }}
            />
            {t("deleteDataOnly")}
          </Choice>
          <Choice>
            <Checkbox
              type="checkbox"
              checked={deleteAccountWithData}
              onChange={(event) => {
                setDeleteAccountWithData(event.target.checked);
                if (event.target.checked) setDeleteDataOnly(false);
              }}
            />
            {t("deleteAccountWithData")}
          </Choice>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? t("buttonIsSubmitting") : t("buttonSubmit")}
          </Button>
        </Form>
      </Container>
    </Section>
  );
};

export default DeleteAccountPage;
