import { Fragment, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { gql, useMutation } from '@apollo/client';

const REGISTER_FOR_EVENT = gql`
  mutation RegisterForEvent($input: RegisterAttendeeInput!) {
    registerForEvent(input: $input) {
      id
      name
      email
      qrCode
      checkedIn
      event {
        id
        title
        start
        location
      }
    }
  }
`;

export default function PurchaseModal({ 
  isOpen, 
  setIsOpen, 
  event, 
  onSuccess 
}) {
  const [registerForEvent, { loading }] = useMutation(REGISTER_FOR_EVENT);
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handlePurchase = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError('');
      const { data } = await registerForEvent({
        variables: { 
          input: {
            eventId: event.id,
            name: formData.name,
            email: formData.email
          }
        }
      });

      if (data?.registerForEvent) {
        onSuccess(data.registerForEvent);
        setIsOpen(false);
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred while registering for the event');
    }
  };

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog
        as="div"
        className="relative z-50"
        onClose={() => setIsOpen(false)}
      >
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black bg-opacity-25" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-md transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all">
                <Dialog.Title
                  as="h3"
                  className="text-lg font-medium leading-6 text-gray-900"
                >
                  Register for Event
                </Dialog.Title>
                
                <form onSubmit={handlePurchase}>
                  <div className="mt-2">
                    <p className="text-sm text-gray-500">
                      Please provide your details to register for:
                    </p>
                    <div className="mt-4 bg-gray-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-gray-900">{event.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">
                        {new Date(event.start).toLocaleDateString()} at {new Date(event.start).toLocaleTimeString()}
                      </p>
                      {event.location && (
                        <p className="text-sm text-gray-600 mt-1">{event.location}</p>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 space-y-4">
                    <div>
                      <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                        Name
                      </label>
                      <input
                        type="text"
                        name="name"
                        id="name"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-black focus:ring-black sm:text-sm"
                      />
                    </div>

                    <div>
                      <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                        Email
                      </label>
                      <input
                        type="email"
                        name="email"
                        id="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-black focus:ring-black sm:text-sm"
                      />
                    </div>
                  </div>

                  {error && (
                    <div className="mt-4 text-sm text-red-600">
                      {error}
                    </div>
                  )}

                  <div className="mt-6 flex justify-end space-x-4">
                    <button
                      type="button"
                      className="inline-flex justify-center rounded-md border border-transparent bg-gray-100 px-4 py-2 text-sm font-medium text-gray-900 hover:bg-gray-200 focus:outline-none"
                      onClick={() => setIsOpen(false)}
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className={`inline-flex justify-center rounded-md border border-transparent px-4 py-2 text-sm font-medium text-white 
                        ${loading 
                          ? 'bg-gray-400 cursor-not-allowed' 
                          : 'bg-black hover:bg-gray-800 focus:outline-none'}`}
                      disabled={loading}
                    >
                      {loading ? 'Processing...' : 'Register Now'}
                    </button>
                  </div>
                </form>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}