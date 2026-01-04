<?php

namespace App\Http\Controllers\API;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller {
    // use custom function to register new user and validate input,create user

    public function register(Request $request) {
        try {
            $validator = Validator::make(($request->all()), [
                'name' => 'required|string|max:255',
                'email' => 'required|string|email|max:255|unique:users',
                'password' => 'required |string|min:8|confirmed',
            ]);

            if ($validator->fails()) {
                return response()->json($validator->errors(), 422);
            }


            $user = User::create([
                'name' => $request->name,
                'email' => $request->email,
                'password' => Hash::make($request->password)
            ]);


            return response()->json([
                "message" => 'user registered successfully',
                'user' => $user
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage()
            ], 500);
        }
    }





    //the custom function user login and return token  check credentials generate token if valid

    public function login(Request $request) {
        try {
            $validator = Validator::make($request->all(), [
                'email' => 'required|string|email|',
                'password' => 'required|string',

            ]);

            if ($validator->fails()) {
                return response()->json($validator->errors(), 422);
            }


            $user = User::where('email', $request->email)->first();

            if (!$user || !Hash::check($request->password, $user->password)) {
                return response()->json([
                    'message' => 'invalid credential',
                ]);
            }

            $token = $user->createToken('auth_token')->accessToken;

            return response()->json([
                'message' => ' user logged in successfully',
                'access_token' => $token,
            ]);
        } catch (\Exception $e) {
            return response()->json([
                'error' => $e->getMessage()
            ], 500);
        }
    }



    // custom function to protected by auth:api middleware  logout:revoke token

    public function logout(Request $request) {
        $request->user()->token()->revoke();

        return response()->json([
            'message' => 'logged out successfully'
        ]);
    }



    //custom function to all user read protected and returns all users

    public function index() {
        return User::all();
    }

    // custom function to read single user by id

    public function show($id) {
        return User::FindOrFail($id);
    }


    //custom function to update the user validates and updates

    public function update(Request $request, $id) {
        $user = User::FindOrFail($id);

        $user->update($request->all());

        return response()->json([
            'message' => 'user updated successfully',
            'user' => $user
        ]);
    }

    // custom function to delete user

    public function destroy($id) {
        $user = User::FindOrFail($id);
        $user->delete();


        return response()->json([
            'message' => 'user deleted successfully',
            'user' => $user,

        ]);
    }
}
