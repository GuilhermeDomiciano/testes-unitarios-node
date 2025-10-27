import request from 'supertest';
import { App } from '../../../src/app';
import { IUser } from '../../../src/interfaces/IUser';
import { IUserResponse } from '../../../src/interfaces/IUserResponse';
import { UserRepository } from '../../../src/endpoints/users/userRepository';

// Cria uma instância da aplicação para executar os testes
const app = new App().server.listen(8081);

describe('UserController', () => {
  afterAll((done) => {
    // Fechar o servidor após os testes
    app.close(done);
  });

  it('Deve retornar a lista de usuários corretamente', async () => {
    const mockUsers: IUser[] = [
      { id: 1, name: 'Naruto', age: 10 },
      { id: 2, name: 'Sasuke', age: 18 },
      { id: 3, name: 'Kakashi', age: 50 },
    ];

    const expectedUsers: IUserResponse[] = [
      { id: 1, name: 'Naruto', age: 10, isOfAge: false },
      { id: 2, name: 'Sasuke', age: 18, isOfAge: true },
      { id: 3, name: 'Kakashi', age: 50, isOfAge: true },
    ];

    jest.spyOn(UserRepository.prototype, 'list').mockReturnValueOnce(mockUsers);

    const response = await request(app).get('/users');
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toEqual(expectedUsers);

    jest.restoreAllMocks();
  });

  it('Deve retornar um usuário específico com o campo isOfAge calculado', async () => {
    const mockUser: IUser = { id: 7, name: 'Sakura', age: 21 };
    const expectedUser: IUserResponse = { id: 7, name: 'Sakura', age: 21, isOfAge: true };

    const spy = jest.spyOn(UserRepository.prototype, 'findOne').mockReturnValueOnce(mockUser);

    const response = await request(app).get('/users/7');
    expect(spy).toHaveBeenCalledWith(7);
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toEqual(expectedUser);

    spy.mockRestore();
  });

  it('Deve retornar 404 quando o usuário não for encontrado', async () => {
    const spy = jest.spyOn(UserRepository.prototype, 'findOne').mockReturnValueOnce(undefined);

    const response = await request(app).get('/users/999');
    expect(spy).toHaveBeenCalledWith(999);
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.data).toBe('Usuário não encontrado');

    spy.mockRestore();
  });

  it('Deve criar um novo usuário quando os dados forem válidos', async () => {
    const newUser: IUser = { id: 10, name: 'Shikamaru', age: 19 };

    const spy = jest.spyOn(UserRepository.prototype, 'save').mockReturnValueOnce(true);

    const response = await request(app).post('/users').send(newUser);

    expect(spy).toHaveBeenCalledWith(newUser);
    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toBe('Usuário criado com sucesso');

    spy.mockRestore();
  });

  it('Deve retornar erro 500 quando ocorrer falha ao criar o usuário', async () => {
    const newUser: IUser = { id: 11, name: 'Choji', age: 18 };

    const spy = jest.spyOn(UserRepository.prototype, 'save').mockReturnValueOnce(false);

    const response = await request(app).post('/users').send(newUser);

    expect(spy).toHaveBeenCalledWith(newUser);
    expect(response.status).toBe(500);
    expect(response.body.success).toBe(false);
    expect(response.body.data).toBe('Falha ao criar o usuário');

    spy.mockRestore();
  });

  it('Deve remover um usuário com sucesso quando o ID for válido', async () => {
    const spy = jest.spyOn(UserRepository.prototype, 'delete').mockReturnValueOnce(true);

    const response = await request(app).delete('/users/20');

    expect(spy).toHaveBeenCalledWith(20);
    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data).toBe('Usuário excluído com sucesso');

    spy.mockRestore();
  });

  it('Deve retornar erro 500 ao tentar remover um usuário inexistente', async () => {
    const spy = jest.spyOn(UserRepository.prototype, 'delete').mockReturnValueOnce(false);

    const response = await request(app).delete('/users/999');

    expect(spy).toHaveBeenCalledWith(999);
    expect(response.status).toBe(500);
    expect(response.body.success).toBe(false);
    expect(response.body.data).toBe('Falha ao remover o usuário');

    spy.mockRestore();
  });
});
