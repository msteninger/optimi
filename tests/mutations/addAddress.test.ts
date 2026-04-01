import { parse } from 'graphql';
import { executor } from '../exectuor';
import fs from 'fs';
import path from 'path';

const DATA_PATH = path.join(__dirname, '../../data/addresses.json');

let originalData: string;

beforeAll(() => {
    originalData = fs.readFileSync(DATA_PATH, 'utf-8');
});

afterAll(() => {
    fs.writeFileSync(DATA_PATH, originalData);
});

describe('addAddress', () => {
    test('Success', async () => {
        const mutation = `
      mutation AddAddress($username: String!, $address: Address!) {
        addAddress(username: $username, address: $address) {
          street
          city
          state
          zipcode
        }
      }
    `;

        const variables = {
            username: 'test_user',
            address: {
                street: '123 Main St.',
                city: 'Anytown',
                state: 'NC',
                zipcode: '12345',
                
            },
        };

        const result = await executor({
            document: parse(mutation),
            variables,
        });

        expect(result).toEqual(
            expect.objectContaining({
                data: {
                    addAddress: {
                        street: '123 Main St.',
                        city: 'Anytown',
                        state: 'NC',
                        zipcode: '12345',
                    },
                },
            })
        );
    });

    test('Duplicate username error', async () => {
        const mutation = `
      mutation AddAddress($username: String!, $address: AddressInput!) {
        addAddress(username: $username, address: $address) {
          street
          city
          zipcode
          state
        }
      }
    `;

        const variables = {
            username: 'testuser',
            address: {
                street: '123 Main St.',
                city: 'Anytown',
                state: 'SC',
                zipcode: '98765',
            },
        };

        const result = await executor({
            document: parse(mutation),
            variables,
        });

        expect(result).toEqual(
            expect.objectContaining({
                errors: expect.arrayContaining([
                    expect.objectContaining({
                        message: 'Address already exists for this user',
                    }),
                ]),
            })
        );
    });
});
