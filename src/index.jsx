import 'core-js/stable';
import 'regenerator-runtime/runtime';
import {
  APP_INIT_ERROR,
  APP_READY,
  subscribe,
  initialize,
  mergeConfig,
  getConfig,
  ensureConfig,
} from '@edx/frontend-platform';
import { AppProvider, ErrorPage } from '@edx/frontend-platform/react';
import {
  UserMessagesProvider,
  DecodePageRoute,
} from '@edx/frontend-app-learning';
import ReactDOM from 'react-dom';
import { Routes, Route } from 'react-router-dom';
import { Helmet } from 'react-helmet';
import messages from './i18n';
import './index.scss';
import initializeStore from './app/store';
import CourseView from './features/course-view/CourseView';
import Layout from './features/layout/Layout';
import Pendo from './features/pendo/Pendo';
import CourseAccessErrorPage from './features/course-access-error-page/CourseAccessErrorPage';

const COURSEWARE_ROUTES = [
  '/course/:courseId/:sequenceId/:unitId',
  '/course/:courseId/:sequenceId',
  '/course/:courseId',
];

ensureConfig(
  ['DISABLE_DESKTOP_HEADER', 'ENABLE_PENDO'],
  'CoursePlayer component',
);

subscribe(APP_READY, () => {
  const enablePendo = getConfig().ENABLE_PENDO;
  const keepaliveScript = getConfig().SESSION_KEEPALIVE_SCRIPT_URL;
  ReactDOM.render(
    <AppProvider store={initializeStore()}>
      <Helmet>
        <link
          rel="shortcut icon"
          href={getConfig().FAVICON_URL}
          type="image/x-icon"
        />
        {enablePendo && (
          <script
            src={getConfig().PENDO_SNIPPET}
            type="text/javascript"
            async
          />
        )}
        {/*
          WGU PingFed SSO keep-alive. Served BY THE LMS
          (academy-oedx-plugin -> wgu_session_keepalive), not bundled here, so
          its behaviour, timings and copy ship with a plugin deploy rather than
          an MFE rebuild -- and the legacy LMS pages run byte-identical code.

          The LMS publishes an empty string when the feature is off, so this
          renders nothing at all in an environment that has not enabled it.

          `defer` rather than `async`: the script mounts a modal into
          document.body and reads localStorage on start, so it wants a parsed
          document. It is tiny and never blocks first paint.
        */}
        {keepaliveScript && (
          <script src={keepaliveScript} type="text/javascript" defer />
        )}
      </Helmet>
      {enablePendo && <Pendo />}
      <UserMessagesProvider>
        <Layout>
          <Routes>
            <Route
              path="/course/:courseId/access-denied"
              element={(
                <DecodePageRoute>
                  <CourseAccessErrorPage />
                </DecodePageRoute>
              )}
            />
            {COURSEWARE_ROUTES.map((route) => (
              <Route
                path={route}
                element={(
                  <DecodePageRoute>
                    <CourseView />
                  </DecodePageRoute>
                )}
                key={route}
              />
            ))}
          </Routes>
        </Layout>
      </UserMessagesProvider>
    </AppProvider>,
    document.getElementById('root'),
  );
});

subscribe(APP_INIT_ERROR, (error) => {
  ReactDOM.render(
    <ErrorPage message={error.message} />,
    document.getElementById('root'),
  );
});

initialize({
  // Gate the whole courseware experience behind a valid session. If the learner
  // isn't authenticated (no JWT) or their session has lapsed and can't be
  // refreshed, frontend-platform redirects them to LOGIN_URL with a `next` back
  // to the course. For WGU that login hop triggers the PingFed SSO handoff and
  // returns them here authenticated — instead of dropping them on the generic
  // "unexpected error / Try Again" page that only ever reloads the same failure.
  requireAuthenticatedUser: true,
  handlers: {
    config: () => {
      mergeConfig(
        {
          ADA_URL: process.env.ADA_URL || null,
          CONTACT_URL: process.env.CONTACT_URL || null,
          COPYRIGHT_STRING: process.env.COPYRIGHT_STRING || null,
          CREDENTIALS_BASE_URL: process.env.CREDENTIALS_BASE_URL || null,
          CREDIT_HELP_LINK_URL: process.env.CREDIT_HELP_LINK_URL || null,
          CUSTOM_PENDO: process.env.CUSTOM_PENDO === 'true' || null,
          DISCUSSIONS_MFE_BASE_URL:
            process.env.DISCUSSIONS_MFE_BASE_URL || null,
          ENTERPRISE_LEARNER_PORTAL_HOSTNAME:
            process.env.ENTERPRISE_LEARNER_PORTAL_HOSTNAME || null,
          ENABLE_JUMPNAV: process.env.ENABLE_JUMPNAV || null,
          ENABLE_NOTICES: process.env.ENABLE_NOTICES || null,
          ENABLE_PENDO: process.env.ENABLE_PENDO === 'true' || null,
          INSIGHTS_BASE_URL: process.env.INSIGHTS_BASE_URL || null,
          PENDO_SNIPPET: process.env.PENDO_SNIPPET || null,
          PENDO_VISITOR_KEY: process.env.PENDO_VISITOR_KEY || null,
          PENDO_VISITOR_IIFE: process.env.PENDO_VISITOR_IIFE || null,
          PENDO_VISITOR_TYPE: process.env.PENDO_VISITOR_TYPE || null,
          PRIVACY_POLICY_URL: process.env.PRIVACY_POLICY_URL || null,
          SEARCH_CATALOG_URL: process.env.SEARCH_CATALOG_URL || null,
          SITE_OPERATOR: process.env.SITE_OPERATOR || '',
          SOCIAL_UTM_MILESTONE_CAMPAIGN:
            process.env.SOCIAL_UTM_MILESTONE_CAMPAIGN || null,
          STUDIO_BASE_URL: process.env.STUDIO_BASE_URL || null,
          SUPPORT_URL: process.env.SUPPORT_URL || null,
          SUPPORT_URL_CALCULATOR_MATH:
            process.env.SUPPORT_URL_CALCULATOR_MATH || null,
          SUPPORT_URL_ID_VERIFICATION:
            process.env.SUPPORT_URL_ID_VERIFICATION || null,
          SUPPORT_URL_VERIFIED_CERTIFICATE:
            process.env.SUPPORT_URL_VERIFIED_CERTIFICATE || null,
          TERMS_OF_SERVICE_URL: process.env.TERMS_OF_SERVICE_URL || null,
          TWITTER_HASHTAG: process.env.TWITTER_HASHTAG || null,
          TWITTER_URL: process.env.TWITTER_URL || null,
          LEGACY_THEME_NAME: process.env.LEGACY_THEME_NAME || null,
          DISABLE_APP_FOOTER: process.env.DISABLE_APP_FOOTER === 'true' || null,
          DISABLE_HEADER_LOGO:
            process.env.DISABLE_HEADER_LOGO === 'true' || null,
          DISABLE_DESKTOP_HEADER:
            process.env.DISABLE_DESKTOP_HEADER === 'true' || null,
          DASHBOARD_BASE_URL: process.env.DASHBOARD_BASE_URL || null,
          FOOTER_LINK_MAP: process.env.FOOTER_LINK_MAP || null,
          ENABLE_DASHBOARD_RETURN_LINK:
            process.env.ENABLE_DASHBOARD_RETURN_LINK === 'true' || null,
          ACCESS_DENIED_PAGE_INSTRUCTIONS_LINK:
            process.env.ACCESS_DENIED_PAGE_INSTRUCTIONS_LINK || '',
          ACCESS_DENIED_PAGE_STUDENT_PORTAL_LINK:
            process.env.ACCESS_DENIED_PAGE_STUDENT_PORTAL_LINK || '',
          ACCESS_DENIED_PAGE_STUDENT_PORTAL_LINK_TEXT:
            process.env.ACCESS_DENIED_PAGE_STUDENT_PORTAL_LINK_TEXT
            || 'Student Portal',
          EXAMS_BASE_URL: process.env.EXAMS_BASE_URL || null,
          PROCTORED_EXAM_FAQ_URL: process.env.PROCTORED_EXAM_FAQ_URL || null,
          PROCTORED_EXAM_RULES_URL:
            process.env.PROCTORED_EXAM_RULES_URL || null,
        },
        'LearnerAppConfig',
      );
    },
  },
  messages,
});
