import { render, screen, fireEvent, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import '@testing-library/jest-dom';
import { ThemeProvider } from '@mui/material/styles';
import { theme } from '../../../../theme';
import FlightSearch from './FlightSearch';
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import { Provider } from 'react-redux';
import { store } from '../../../../store/store';
import { useFormik } from 'formik';
import CustomAutocomplete from '../../../../components/core-module/autocomplete-suggestion/CustomAutocomplete';


beforeAll(() => {
  i18n.use(initReactI18next).init({
    lng: 'en',
    fallbackLng: 'en',
    resources: { en: { translation: {} } },
    interpolation: { escapeValue: false },
  });
});

jest.mock('formik', () => ({
  useFormik: jest.fn(),
}));
jest.mock('@reduxjs/toolkit/query/react', () => ({
  ...jest.requireActual('@reduxjs/toolkit/query/react'),
  fetchBaseQuery: () => jest.fn(),
}));
// jest.mock('../../../../store/musafirFlightLookupApi', () => ({
//   ...jest.requireActual('../../../../store/musafirFlightLookupApi'),
//   useFetchAirportQuery: jest.fn(() => ({
//     data: { airports: [{ Description: 'John F. Kennedy', Code: 'JFK' }] },
//     isLoading: false,
//     error: null,
//   })),

//   useFetchAirlineQuery: jest.fn(() => ({
//     data: { airlines: [{ code: 'AA', name: 'American Airlines' }] },
//     isLoading: false,
//     error: null,
//   })),
//   useFetchCabinClassQuery: jest.fn(() => ({
//     data: { cabinClasses: [{ code: 'Economy', name: 'Economy Class' }] },
//     isLoading: false,
//     error: null,
//   })),
// }));
jest.mock('../../../../store/musafirFlightLookupApi', () => ({
  ...jest.requireActual('../../../../store/musafirFlightLookupApi'),

  useFetchPaxMutation: () => [
    jest.fn().mockResolvedValue({ data: { pax: { adult: 1, child: 0, infant: 0 } } }),
    { data: { pax: { adult: 1, child: 0, infant: 0 } }, isLoading: false, error: null }
  ],

  useFetchCabinClassMutation: () => [
    jest.fn().mockResolvedValue({ data: { cabinClasses: [{ code: 'Economy', name: 'Economy Class' }] } }),
    { data: { cabinClasses: [{ code: 'Economy', name: 'Economy Class' }] }, isLoading: false, error: null }
  ],

  useFetchAirlineMutation: () => [
    jest.fn().mockResolvedValue({ data: { airlines: [{ code: 'AA', name: 'American Airlines' }] } }),
    { data: { airlines: [{ code: 'AA', name: 'American Airlines' }] }, isLoading: false, error: null }
  ],
}));

const mocksegment = {
  originData: [{ value: '1', label: 'Origin' }],
  destinationData: [{ value: '2', label: 'Destination' }],
  from: 'DXB',
  to: 'NYC',
  departureDate: '12/12/22',
};

jest.mock('@apollo/client', () => {
  const actualApollo = jest.requireActual('@apollo/client');
  return {
    ...actualApollo,
    ApolloClient: jest.fn(() => ({
      query: jest.fn(),
      mutate: jest.fn(),
    })),
  };
});

const configureFormikMock = (
  initialValues: {
    tripType: string;
    returnDate: string;
    cabinClass: string;
    airlines: string;
    pax: { adult: number; child: number; infant: number };
    multiCitySegments: {
      originData: { value: string; label: string }[];
      destinationData: { value: string; label: string }[];
      from: string;
      to: string;
      departureDate: string;
    }[];
  },
  validationSchema: jest.Mock<any, any, any> = jest.fn(),
  onSubmit: jest.Mock<any, any, any> = jest.fn(),
  errors = {},
  touched = {},
  handleSubmit: jest.Mock = jest.fn(),
  handleBlur: jest.Mock = jest.fn(),
  setFormikState: jest.Mock = jest.fn(),
  validateForm: jest.Mock = jest.fn(),
  setFieldValue: jest.Mock = jest.fn(),
  setFieldTouched: jest.Mock = jest.fn()
) => {
  (useFormik as jest.Mock).mockImplementation((config) => ({
    ...config,
    validationSchema,
    onSubmit,
    values: initialValues,
    errors,
    touched,
    handleSubmit,
    handleBlur,
    setFormikState,
    validateForm,
    setFieldValue,
    setFieldTouched,
  }));
};

const Option = {
  airport: 'Some Airport',
  value: 'American Airlines',
  label: 'Some City, American Airlines (AA)',
  cityName:'Delhi',
  city:'Dubai',
  code:'DXB'
};

const renderComponent = async (initialValues: any) => {
  configureFormikMock(
    initialValues,
    jest.fn(),
    jest.fn(),
    true,
    true,
    jest.fn(),
    jest.fn(),
    jest.fn(),
    jest.fn(),
    jest.fn(),
    jest.fn()
  );
  const RouterWrapper = ({ children }: any) => (
    <MemoryRouter
      future={{
        v7_startTransition: true,
        v7_relativeSplatPath: true
      }}
    >
      {children}
    </MemoryRouter>
  );
  // Render synchronously first to avoid undefined issues
  const renderResult = render(
    <RouterWrapper>
      <ThemeProvider theme={theme}>
        <Provider store={store}>
          <FlightSearch />
          {/* Remove disableUnderline prop if it's causing issues */}
          <CustomAutocomplete
            options={[Option, Option, Option]}
            value={Option}
            placeholder={''}
            name={''}
            onChange={jest.fn()}
            onChangeCapture={jest.fn()}
            onBlur={jest.fn()}
            error={false}
            touched={false}
            label={''}
          // If you need to pass disableUnderline, make sure it's supported by the component
          // disableUnderline={false} 
          />
        </Provider>
      </ThemeProvider>
    </RouterWrapper>
  );

  // Then use act to wait for any state updates
  await act(async () => {
    // Wait a small amount of time for any state updates to process
    await new Promise(resolve => setTimeout(resolve, 0));
  });

  return renderResult;
};

describe('FlightSearch component ', () => {
  it('renders flight search form for multicity', async () => {
    const renderResult = await renderComponent({
      tripType: 'multicity',
      returnDate: '29/12/24',
      cabinClass: 'Economy',
      airlines: 'American Airlines',
      pax: { adult: 1, child: 0, infant: 0 },
      multiCitySegments: [mocksegment, mocksegment, mocksegment, mocksegment, mocksegment],
    });

    expect(renderResult.getByText('search_flight')).toBeInTheDocument();

    // When you want to test interactions, wrap them in act() as well:
    // await act(async () => {
    //   const oneWayRadio = screen.getByTestId('swap-0-locations');
    //   fireEvent.click(oneWayRadio);
    // });
  });

  it('renders flight search form for roundtrip', async () => {
    const renderResult = await renderComponent({
      tripType: 'roundtrip',
      returnDate: '28/12/24',
      cabinClass: 'Economy',
      airlines: 'American Airlines',
      pax: { adult: 1, child: 0, infant: 0 },
      multiCitySegments: [mocksegment, mocksegment, mocksegment, mocksegment, mocksegment],
    });

    expect(renderResult.getByText('search_flight')).toBeInTheDocument();
  });

  it('renders flight search form for one_Way', async () => {
    const handleMultiCitySwap = jest.fn();
    const renderResult = await renderComponent({
      tripType: 'oneway',
      returnDate: '27/12/24',
      cabinClass: 'Economy',
      airlines: 'American Airlines',
      pax: { adult: 1, child: 0, infant: 0 },
      multiCitySegments: [mocksegment, mocksegment, mocksegment, mocksegment, mocksegment],
    });

    expect(renderResult.getByText('search_flight')).toBeInTheDocument();
  });

  it('renders flight search form for multicity_2', async () => {
    const renderResult = await renderComponent({
      tripType: 'multicity',
      returnDate: '30/12/24',
      cabinClass: 'Economy',
      airlines: 'American Airlines',
      pax: { adult: 1, child: 0, infant: 0 },
      multiCitySegments: [mocksegment, mocksegment, mocksegment, mocksegment, mocksegment],
    });

    expect(renderResult.getByText('search_flight')).toBeInTheDocument();

    const removeSegmentButtons = screen.getAllByLabelText('remove segment');
    expect(removeSegmentButtons.length).toBeGreaterThan(0);

    const tripTypeLabel = screen.getAllByLabelText('trip-type-label');
    expect(tripTypeLabel.length).toBeGreaterThan(0);

    // If you want to test interactions later, wrap them in act():
    // await act(async () => {
    //   fireEvent.click(removeSegmentButtons[0]);
    // });
  });
});